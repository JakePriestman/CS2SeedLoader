using CS2SeedLoader.Models.Event;
using CS2SeedLoader.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.Mvc.Rendering;
using System.Net;

namespace CS2SeedLoader.Pages;

public class OverviewModel(IEventTableService eventTableService) : PageModel
{
	[BindProperty]
	public string SelectedEvent { get; set; } = string.Empty;

	[BindProperty]
	public string NewEventId { get; set; } = string.Empty;

	[BindProperty]
	public string NewEventName { get; set; } = string.Empty;

	public List<SelectListItem> EventOptions { get; set; } = [];

	public async Task OnGetAsync()
	{
		await LoadEventsAsync();
	}

	public async Task<IActionResult> OnPostChooseEvent()
	{
		await LoadEventsAsync();

		var eventName = EventOptions.First(x => x.Value == SelectedEvent).Text;

		var encodedName = WebUtility.UrlEncode(eventName);

		return RedirectToPage("/Stage", new
		{
			eventId = SelectedEvent,
			eventName,
			stage = Stages.Stage1
		});
	}

	public async Task<IActionResult> OnPostCreateEvent()
	{
		await eventTableService.UpsertEventAsync(NewEventId, NewEventName);

		return RedirectToPage();
	}

	private async Task LoadEventsAsync()
	{
		var events = await eventTableService.GetAllEventsAsync();

		EventOptions = [.. events.Where(x => !x.Disabled).Select(x => new SelectListItem
		{
			Text = x.Name,
			Value = x.Id
		})];
	}
}


using CS2SeedLoader.APIs;
using CS2SeedLoader.Models.Event;
using CS2SeedLoader.Models.Steam;
using CS2SeedLoader.Models.StorageAccount;
using CS2SeedLoader.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using System.Text.Json;

namespace CS2SeedLoader.Pages
{
    public class StageModel(ISteamAPI steamAPI, ISeedsTableService seedsTableService) : PageModel
    {
		[BindProperty]
		public string SelectedEvent { get; set; } = string.Empty;

		[BindProperty(SupportsGet = true)]
		public required string EventId { get; init; }

		[BindProperty(SupportsGet = true)]
		public required string EventName { get; init; }

		[BindProperty(SupportsGet = true)]
		public required Stages Stage { get; init; }

		public List<Team> Teams { get; set; } = [];

		public List<Seed> Seeds { get; set; } = [];

		public async Task OnGetAsync()
        {
			await LoadTeamsAsync();
			await LoadSeedsInStageAsync();
		}

		public async Task<IActionResult> OnPostSeeds(string seedsToPost)
		{
			await LoadTeamsAsync();

			List<string> imageNames = [.. JsonSerializer.Deserialize<List<string>>(seedsToPost)!.Select(x => x.Replace(".png", ""))];

			IEnumerable<Team> teams = Teams.Where(x => imageNames.Contains(x.Logo!));

			Seeds = [];

			for (int i = 0; i < imageNames.Count; i++)
			{
				string logoName = imageNames[i]; 

				var team = Teams.FirstOrDefault(t => t.Logo == logoName); 
				
				if (team != null) 
				{ 
					Seeds.Add(new Seed 
					{ 
						PartitionKey = EventId, 
						RowKey = team.Name!,
						Rank = i + 1
					});
				} 
			}

			await seedsTableService.UpsertSeedsAsync(Seeds, Stage, EventId);

			return RedirectToPage("/Stage", new 
			{ 
				eventId = EventId, 
				eventName = EventName, 
				stage = Stage 
			});
		}

		private async Task LoadTeamsAsync()
		{
			var layout = steamAPI.GetTournamentLayoutAsync(EventId);

			Teams = [.. layout.Result.Result!.Teams];
		}

		private async Task LoadSeedsInStageAsync()
		{
			Seeds = [ ..await seedsTableService.GetSeedsInStageAsync(Stage, EventId)];
		}
    }
}

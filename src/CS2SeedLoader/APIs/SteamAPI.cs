using CS2SeedLoader.Models.Configurations;
using CS2SeedLoader.Models.Steam;
using Microsoft.Extensions.Options;
using System.Text.Json;

namespace CS2SeedLoader.APIs;

public interface ISteamAPI
{
	Task<GetResult<TournamentLayout>> GetTournamentLayoutAsync(string eventId);
}

public class SteamAPI(HttpClient httpClient, JsonSerializerOptions serializerOptions, IOptionsMonitor<SteamConfig> config) : ISteamAPI
{
	private readonly SteamConfig _config = config.CurrentValue;
	public async Task<GetResult<TournamentLayout>> GetTournamentLayoutAsync(string eventId)
	{
		HttpRequestMessage request = new(HttpMethod.Get, $"/ICSGOTournaments_730/GetTournamentLayout/v1?key={_config.WebApiKey}&event={eventId}");

		HttpResponseMessage response = await httpClient.SendAsync(request);

		response.EnsureSuccessStatusCode();

		string json = await response.Content.ReadAsStringAsync();

		return JsonSerializer.Deserialize<GetResult<TournamentLayout>>(json, serializerOptions)!;
	}
}
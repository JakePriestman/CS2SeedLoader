using Azure;
using Azure.Data.Tables;
using CS2SeedLoader.Models.Event;
using CS2SeedLoader.Models.StorageAccount;

namespace CS2SeedLoader.Services;

public interface ISeedsTableService
{
	Task<IReadOnlyCollection<Seed>> GetSeedsInStageAsync(Stages stage, string eventId);
	Task UpsertSeedsAsync(List<Seed> seeds, Stages stage, string eventId);
}

public class SeedsTableService(TableServiceClient tableServiceClient) : ISeedsTableService
{
	public async Task<IReadOnlyCollection<Seed>> GetSeedsInStageAsync(Stages stage, string eventId)
	{
		string tableName = stage.ToString().ToLower();
		TableClient client = tableServiceClient.GetTableClient(tableName);

		AsyncPageable<Seed> query = client.QueryAsync<Seed>(x => x.PartitionKey == eventId);

		List<Seed> results = [];

		await foreach (var item in query)
		{
			results.Add(item);
		}

		return results.OrderBy(s => s.Rank).ToList();
	}

	public async Task UpsertSeedsAsync(List<Seed> seeds, Stages stage, string eventId)
	{
		string tableName = stage.ToString().ToLower();
		TableClient client = tableServiceClient.GetTableClient(tableName);

		foreach (var seed in seeds)
		{
			await client.UpsertEntityAsync(seed);
		}
	}
}

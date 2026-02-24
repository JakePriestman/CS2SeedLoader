using Azure;
using Azure.Data.Tables;

namespace CS2SeedLoader.Models.StorageAccount;

public class Seed : ITableEntity
{
	public required string PartitionKey { get; set; } //Event Id
	public required string RowKey { get; set; } //Team name
	public int Rank { get; set; }
	public DateTimeOffset? Timestamp { get; set; }
	public ETag ETag { get; set; }
}

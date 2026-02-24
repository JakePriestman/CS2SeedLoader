using Azure.Data.Tables;
using Azure.Identity;
using CS2SeedLoader.APIs;
using CS2SeedLoader.Models.Configurations;
using CS2SeedLoader.Services;
using Microsoft.Extensions.Options;
using System.Text.Json;

namespace CS2SeedLoader.Extensions;

public static class ServiceCollectionExtensions
{
	public static void ConfigureServices(this IServiceCollection services, IConfigurationRoot config)
	{
		services.AddOptions<SteamConfig>().Bind(config.GetSection(nameof(SteamConfig)));
		services.AddOptions<AuthorizationConfig>().Bind(config.GetSection(nameof(AuthorizationConfig)));

		services.AddAuth();
		services.AddJsonSerialization();
		services.AddHttpClients(config);
		services.AddTableStorage(config);

		services.AddRazorPages(options => 
		{
			options.Conventions.AuthorizeFolder("/");
		});
	}

	public static void AddAuth(this IServiceCollection services)
	{
		using var provider = services.BuildServiceProvider(); 
		AuthorizationConfig? authConfig = provider.GetRequiredService<IOptions<AuthorizationConfig>>().Value;

		services.AddAuthentication(options =>
				{
					options.DefaultScheme = "Cookies";
					options.DefaultChallengeScheme = "Microsoft";
				})
				.AddCookie("Cookies")
				.AddMicrosoftAccount("Microsoft", options =>
				{
					options.ClientId = authConfig.ClientId;
					options.ClientSecret = authConfig.ClientSecret;
					options.CallbackPath = "/signin-microsoft";
				});
	}

	public static void AddJsonSerialization(this IServiceCollection services)
	{
		services.AddSingleton<JsonSerializerOptions>(_ => new()
		{
			PropertyNameCaseInsensitive = true
		});
	}

	public static void AddHttpClients(this IServiceCollection services, IConfigurationRoot config)
	{
		string? steamAPIURL = config["Steam:APIURL"];

		services.AddHttpClient<ISteamAPI, SteamAPI>(opt => opt.BaseAddress = new Uri(steamAPIURL!));
	}

	public static void AddTableStorage(this IServiceCollection services, IConfigurationRoot config)
	{
		string? tableStorageUrl = config["TableStorage:URL"];

		if (tableStorageUrl is not null)
			services.AddSingleton(new TableServiceClient(new Uri(tableStorageUrl), new DefaultAzureCredential()));

		services.AddSingleton<ISeedsTableService, SeedsTableService>();
		services.AddSingleton<IEventTableService, EventTableService>();
	}
}

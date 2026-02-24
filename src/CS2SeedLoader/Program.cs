using CS2SeedLoader.Extensions;

var builder = WebApplication.CreateBuilder(args);

IConfigurationBuilder configBuilder = builder.Configuration;
IConfigurationRoot config = configBuilder.Build();
configBuilder.AddKeyVault(config);

IServiceCollection services = builder.Services;
services.ConfigureServices(config);
builder.Services.AddHttpContextAccessor();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
	app.UseExceptionHandler("/Error");
	app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

app.MapRazorPages();

app.MapGet("/", context => {
	context.Response.Redirect("/Overview");
	return Task.CompletedTask;
});

app.Run();

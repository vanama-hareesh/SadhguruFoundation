
using Livekit.Server.Sdk.Dotnet;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using System;

var builder = WebApplication.CreateBuilder(args);

// Add CORS for frontend
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

app.UseCors();

// Read LiveKit credentials from environment variables (recommended for production hosts)
var livekitApiKey = Environment.GetEnvironmentVariable("LIVEKIT_API_KEY") ?? builder.Configuration["LIVEKIT_API_KEY"];
var livekitApiSecret = Environment.GetEnvironmentVariable("LIVEKIT_API_SECRET") ?? builder.Configuration["LIVEKIT_API_SECRET"];

app.MapGet("/api/token", (string room, string user) =>
{
    if (string.IsNullOrWhiteSpace(livekitApiKey) || string.IsNullOrWhiteSpace(livekitApiSecret))
    {
        return Results.Problem("Server missing LiveKit credentials. Set LIVEKIT_API_KEY and LIVEKIT_API_SECRET.");
    }

    var token = new AccessToken(livekitApiKey, livekitApiSecret)
        .WithIdentity(user)
        .WithGrants(new VideoGrants { RoomJoin = true, Room = room })
        .WithTtl(TimeSpan.FromHours(1));

    return Results.Ok(new { token = token.ToJwt() });
});

app.Run();

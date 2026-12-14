
using Backend.Data;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// ==================================================
// SERVER CONFIGURATION
// ==================================================

// Backend berjalan pada port 5119
builder.WebHost.UseUrls("http://0.0.0.0:5119");

// ==================================================
// DATABASE - SQL SERVER
// ==================================================

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
    ));

// ==================================================
// CONTROLLERS & JSON OPTIONS
// ==================================================

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler =
            ReferenceHandler.IgnoreCycles;

        options.JsonSerializerOptions.DefaultIgnoreCondition =
            JsonIgnoreCondition.WhenWritingNull;
    });

// ==================================================
// SWAGGER
// ==================================================

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// ==================================================
// CORS - REACT JS & VERCEL
// ==================================================

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:5173",
                "http://localhost:3000",
                "http://127.0.0.1:5173",
                "https://form-checklist-pertamina.vercel.app"
            )
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

// ==================================================
// BUILD APPLICATION
// ==================================================

var app = builder.Build();

// ==================================================
// CORS MIDDLEWARE
// ==================================================

app.UseCors("FrontendPolicy");

// ==================================================
// ROOT ENDPOINT - HEALTH CHECK
// ==================================================

app.MapGet("/", () =>
{
    return Results.Ok(new
    {
        status = "Online",
        message = "Form Checklist Pertamina API is running",
        port = 5119
    });
});

// ==================================================
// SEED DATABASE ON STARTUP
// ==================================================

using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;

    try
    {
        var dbContext =
            services.GetRequiredService<ApplicationDbContext>();

        await dbContext.Database.MigrateAsync();
        await DbInitializer.SeedDataAsync(dbContext);
    }
    catch (Exception ex)
    {
        var logger =
            services.GetRequiredService<ILogger<Program>>();

        logger.LogError(
            ex,
            "An error occurred while seeding the database."
        );
    }
}

// ==================================================
// SWAGGER
// ==================================================

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// ==================================================
// MAP CONTROLLERS
// ==================================================

app.MapControllers();

// ==================================================
// RUN APPLICATION
// ==================================================

app.Run();

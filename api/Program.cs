using System.Text;
using Ciftlik.Api.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Ciftlik.Api.Services;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseSentry();

builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<IKullaniciServisi, KullaniciServisi>();

builder.Services.AddDbContext<AppDbContext>(o =>
    o.UseNpgsql(builder.Configuration.GetConnectionString("Varsayilan")));

builder.Services.AddIdentityCore<IdentityUser>(o =>
    {
        o.Password.RequiredLength = 8;
        o.Password.RequireNonAlphanumeric = false;
    })
    .AddEntityFrameworkStores<AppDbContext>();

var jwt = builder.Configuration.GetSection("Jwt");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        o.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwt["Issuer"],
            ValidateAudience = true,
            ValidAudience = jwt["Audience"],
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["Key"]!)),
            ValidateLifetime = true,
        };
    });
builder.Services.AddAuthorization();

builder.Services.AddCors(o => o.AddPolicy("Angular", p =>
    p.WithOrigins("http://localhost:4200").AllowAnyHeader().AllowAnyMethod()));

var redisBaglanti = builder.Configuration.GetConnectionString("Redis");
if (!string.IsNullOrEmpty(redisBaglanti))
    builder.Services.AddStackExchangeRedisCache(o => o.Configuration = redisBaglanti);
else
    builder.Services.AddDistributedMemoryCache();
builder.Services.AddControllers();
builder.Services.AddScoped<MailServisi>();
builder.Services.AddHostedService<HatirlatmaServisi>();

var app = builder.Build();

using (var kapsam = app.Services.CreateScope())
{
    await kapsam.ServiceProvider.GetRequiredService<AppDbContext>().Database.MigrateAsync();
}

app.UseCors("Angular");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

await app.RunAsync();
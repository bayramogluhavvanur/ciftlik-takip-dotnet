using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;

namespace tests_api;

public class IzolasyonTestleri(WebApplicationFactory<Program> factory)
    : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client = factory.CreateClient();

    private async Task<string> KullaniciKaydetVeTokenAlAsync()
    {
        var id = Guid.NewGuid().ToString("N")[..8];
        var istek = new
        {
            kullaniciAdi = $"test_{id}",
            email = $"test_{id}@ornek.com",
            telefon = "05550000000",
            sifre = "GucluSifre123!"
        };

        var yanit = await _client.PostAsJsonAsync("/api/auth/kayit", istek);
        var kayitGovde = await yanit.Content.ReadAsStringAsync();
        Assert.True(yanit.IsSuccessStatusCode, $"{yanit.StatusCode}: {kayitGovde}");

        var json = await yanit.Content.ReadFromJsonAsync<JsonElement>();
        return json.GetProperty("token").GetString()!;
    }

    [Fact]
    public async Task KullaniciB_KullaniciA_Tarlasina_Erisemez()
    {
        var tokenA = await KullaniciKaydetVeTokenAlAsync();
        var tokenB = await KullaniciKaydetVeTokenAlAsync();

        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", tokenA);

        var tarla = new
        {
            isim = "Izolasyon Test Tarlasi",
            donum = 100
        };

        var ekleYanit = await _client.PostAsJsonAsync("/api/tarlalar", tarla);
        var ekleGovde = await ekleYanit.Content.ReadAsStringAsync();
        Assert.True(ekleYanit.IsSuccessStatusCode, $"{ekleYanit.StatusCode}: {ekleGovde}");

        var eklenen = await ekleYanit.Content.ReadFromJsonAsync<JsonElement>();
        var tarlaId = eklenen.GetProperty("id").GetInt32();

        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", tokenB);

        var bGet = await _client.GetAsync($"/api/tarlalar/{tarlaId}");
        var bPut = await _client.PutAsJsonAsync($"/api/tarlalar/{tarlaId}", new
        {
            id = tarlaId,
            isim = "Izolasyon Test Tarlasi",
            donum = 100
        });
        var bDelete = await _client.DeleteAsync($"/api/tarlalar/{tarlaId}");

        Assert.Equal(HttpStatusCode.NotFound, bGet.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, bPut.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, bDelete.StatusCode);

        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", tokenA);
        var aGet = await _client.GetAsync($"/api/tarlalar/{tarlaId}");
        Assert.Equal(HttpStatusCode.OK, aGet.StatusCode);
    }
}
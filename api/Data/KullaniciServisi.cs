using System.Security.Claims;

namespace Ciftlik.Api.Data;

public interface IKullaniciServisi
{
    string? SahipId { get; }
}

public class KullaniciServisi(IHttpContextAccessor erisim) : IKullaniciServisi
{
    public string? SahipId => erisim.HttpContext?.User.FindFirstValue("sahip");
}
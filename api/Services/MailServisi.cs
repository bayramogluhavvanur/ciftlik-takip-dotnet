using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace Ciftlik.Api.Services;

public class MailServisi(IConfiguration ayar, ILogger<MailServisi> logger)
{
    public async Task GonderAsync(string aliciEmail, string konu, string icerik)
    {
        var sunucu = ayar["Mail:SmtpHost"];
        var port = int.TryParse(ayar["Mail:SmtpPort"], out var p) ? p : 587;
        var gonderen = ayar["Mail:Gonderen"];
        var sifre = ayar["Mail:Sifre"];

        if (string.IsNullOrWhiteSpace(sunucu) || string.IsNullOrWhiteSpace(gonderen) || string.IsNullOrWhiteSpace(sifre))
        {
            if (logger.IsEnabled(LogLevel.Information))
            {
                logger.LogInformation("[MAIL SIMULASYON] Kime: {Email} | Konu: {Konu} | Icerik: {Icerik}",
                    aliciEmail, konu, icerik);
            }
            return;
        }

        var mesaj = new MimeMessage();
        mesaj.From.Add(MailboxAddress.Parse(gonderen));
        mesaj.To.Add(MailboxAddress.Parse(aliciEmail));
        mesaj.Subject = konu;
        mesaj.Body = new TextPart("html") { Text = icerik };

        using var istemci = new SmtpClient();
        await istemci.ConnectAsync(sunucu, port, SecureSocketOptions.StartTls);
        await istemci.AuthenticateAsync(gonderen, sifre);
        await istemci.SendAsync(mesaj);
        await istemci.DisconnectAsync(true);
    }
}
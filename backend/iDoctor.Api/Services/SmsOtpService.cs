
using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Serialization;

namespace iDoctor.Api.Services;

public sealed record SmsOtpResult(
    bool Success,
    int? StatusCode = null
);

public class SmsOtpService : ISmsOtpService
{
    private readonly HttpClient _httpClient;

    public SmsOtpService(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<SmsOtpResult> SendOtpAsync(
        string telephone,
        CancellationToken cancellationToken = default)
    {
        var response = await _httpClient.PostAsJsonAsync(
            "/api/auth/sms/send",
            new { telephone },
            cancellationToken
        );

        return new SmsOtpResult(
            response.StatusCode == HttpStatusCode.Accepted,
            (int)response.StatusCode
        );
    }

    public async Task<SmsOtpResult> VerifyOtpAsync(
        string telephone,
        string code,
        CancellationToken cancellationToken = default)
    {
        var response = await _httpClient.PostAsJsonAsync(
            "/api/auth/sms/verify",
            new { telephone, code },
            cancellationToken
        );

        if (!response.IsSuccessStatusCode)
        {
            return new SmsOtpResult(
                false,
                (int)response.StatusCode
            );
        }

        var result = await response.Content
            .ReadFromJsonAsync<VerifyOtpResponse>(
                cancellationToken: cancellationToken
            );

        return new SmsOtpResult(
            result?.Verified == true,
            (int)response.StatusCode
        );
    }

    private sealed class VerifyOtpResponse
    {
        [JsonPropertyName("verified")]
        public bool Verified { get; set; }
    }
}

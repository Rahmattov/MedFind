
namespace iDoctor.Api.Services;

public interface ISmsOtpService
{
    Task<SmsOtpResult> SendOtpAsync(
        string telephone,
        CancellationToken cancellationToken = default);

    Task<SmsOtpResult> VerifyOtpAsync(
        string telephone,
        string code,
        CancellationToken cancellationToken = default);
}

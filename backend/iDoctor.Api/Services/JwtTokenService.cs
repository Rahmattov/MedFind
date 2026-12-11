using System.Security.Claims;
using System.Text;
using iDoctor.Api.Settings;
using iDoctor.Domain.Entities;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace iDoctor.Api.Services;

public interface IJwtTokenService
{
    (string Token, DateTime ExpiresAtUtc) CreateToken(User user, IEnumerable<string> roles);
}

public class JwtTokenService : IJwtTokenService
{
    private readonly JwtOptions _options;

    public JwtTokenService(IOptions<JwtOptions> options) => _options = options.Value;

    
public (string Token, DateTime ExpiresAtUtc) CreateToken(
    User user,
    IEnumerable<string> roles)
{
    var expires = DateTime.UtcNow.AddMinutes(_options.ExpiresMinutes);

    var claims = new List<Claim>
    {
        new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
        new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
        new("name", string.IsNullOrWhiteSpace(user.FullName)
            ? user.PhoneNumber ?? user.Id.ToString()
            : user.FullName)
    };

    // Add email only when it exists.
    if (!string.IsNullOrWhiteSpace(user.Email))
    {
        claims.Add(new Claim(
            JwtRegisteredClaimNames.Email,
            user.Email
        ));
    }

    // Add phone number.
    if (!string.IsNullOrWhiteSpace(user.PhoneNumber))
    {
        claims.Add(new Claim(
            "phone_number",
            user.PhoneNumber
        ));
    }

    claims.AddRange(roles.Select(role => new Claim("role", role)));

    var key = new SymmetricSecurityKey(
        Encoding.UTF8.GetBytes(_options.Key)
    );

    var descriptor = new SecurityTokenDescriptor
    {
        Subject = new ClaimsIdentity(claims),
        Expires = expires,
        Issuer = _options.Issuer,
        Audience = _options.Audience,
        SigningCredentials = new SigningCredentials(
            key,
            SecurityAlgorithms.HmacSha256
        )
    };

    return (
        new JsonWebTokenHandler().CreateToken(descriptor),
        expires
    );
}

}
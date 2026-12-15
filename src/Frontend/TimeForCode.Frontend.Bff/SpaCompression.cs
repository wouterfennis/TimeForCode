using Microsoft.AspNetCore.ResponseCompression;

namespace TimeForCode.Frontend.Bff
{
    /// <summary>
    /// Compresses the SPA's own files (HTML, scripts, styles, SVG) with Brotli or gzip, which shrinks the JavaScript to about a third.
    /// API answers and the session status are left alone: they can hold personal data, and compressing secrets next to
    /// attacker-influenced text over HTTPS opens the door to BREACH-style attacks.
    /// </summary>
    internal static class SpaCompression
    {
        private static readonly string[] SpaMimeTypes = ["text/html", "text/javascript", "application/javascript", "text/css", "image/svg+xml"];

        public static IServiceCollection AddSpaCompression(this IServiceCollection services) => services.AddResponseCompression(options =>
        {
            options.EnableForHttps = true;
            options.MimeTypes = SpaMimeTypes;
            options.Providers.Add<BrotliCompressionProvider>();
            options.Providers.Add<GzipCompressionProvider>();
        });

        public static IApplicationBuilder UseSpaCompression(this IApplicationBuilder app) => app.UseResponseCompression();
    }
}
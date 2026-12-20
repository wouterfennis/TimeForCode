using AwesomeAssertions;

namespace TimeForCode.Frontend.Bff.Tests
{
    [TestClass]
    public sealed class SecurityHeadersTests
    {
        public TestContext TestContext { get; set; } = null!;

        private BffFactory _factory = null!;
        private HttpClient _browser = null!;

        [TestInitialize]
        public void Initialize()
        {
            _factory = new BffFactory();
            _browser = _factory.CreateBrowser();
        }

        [TestCleanup]
        public void Cleanup()
        {
            _browser.Dispose();
            _factory.Dispose();
        }

        [TestMethod]
        [DataRow("/", "Content-Security-Policy", "default-src 'self'; img-src 'self' https://opengraph.githubassets.com https://avatars.githubusercontent.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'")]
        [DataRow("/", "X-Content-Type-Options", "nosniff")]
        [DataRow("/", "Referrer-Policy", "strict-origin-when-cross-origin")]
        [DataRow("/assets/missing.js", "Content-Security-Policy", "default-src 'self'; img-src 'self' https://opengraph.githubassets.com https://avatars.githubusercontent.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'")]
        [DataRow("/assets/missing.js", "X-Content-Type-Options", "nosniff")]
        [DataRow("/assets/missing.js", "Referrer-Policy", "strict-origin-when-cross-origin")]
        [DataRow("/api/donation/v1/Project", "Content-Security-Policy", "default-src 'self'; img-src 'self' https://opengraph.githubassets.com https://avatars.githubusercontent.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'")]
        [DataRow("/api/donation/v1/Project", "X-Content-Type-Options", "nosniff")]
        [DataRow("/api/donation/v1/Project", "Referrer-Policy", "strict-origin-when-cross-origin")]
        public async Task Get_AnyResponse_CarriesSecurityHeader(string path, string header, string value)
        {
            var response = await _browser.GetAsync(path, TestContext.CancellationToken);

            response.Headers.GetValues(header).Should().ContainSingle().Which.Should().Be(value);
        }

        [TestMethod]
        [DataRow("unsafe-inline")]
        [DataRow("unsafe-eval")]
        public async Task Get_AnyResponse_ContentSecurityPolicyAllowsNoUnsafeScriptSources(string forbidden)
        {
            var response = await _browser.GetAsync("/", TestContext.CancellationToken);

            response.Headers.GetValues("Content-Security-Policy").Single().Should().NotContain(forbidden);
        }
    }
}
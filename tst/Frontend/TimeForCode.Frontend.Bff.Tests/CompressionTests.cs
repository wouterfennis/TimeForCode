using AwesomeAssertions;
using System.Net.Http.Headers;

namespace TimeForCode.Frontend.Bff.Tests
{
    [TestClass]
    public sealed class CompressionTests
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
        [DataRow("/assets/app.js")]
        [DataRow("/")]
        public async Task Get_SpaFile_IsCompressedForABrowserThatAcceptsIt(string path)
        {
            var response = await GetAcceptingCompressionAsync(path);

            response.Content.Headers.ContentEncoding.Should().ContainSingle().Which.Should().BeOneOf("br", "gzip");
        }

        [TestMethod]
        public async Task Get_ApiResponse_IsNeverCompressed()
        {
            var response = await GetAcceptingCompressionAsync("/api/donation/v1/Project");

            response.Content.Headers.ContentEncoding.Should().BeEmpty();
        }

        private async Task<HttpResponseMessage> GetAcceptingCompressionAsync(string path)
        {
            using var request = new HttpRequestMessage(HttpMethod.Get, path);
            request.Headers.AcceptEncoding.Add(new StringWithQualityHeaderValue("br"));
            request.Headers.AcceptEncoding.Add(new StringWithQualityHeaderValue("gzip"));
            return await _browser.SendAsync(request, TestContext.CancellationToken);
        }
    }
}
using AwesomeAssertions;
using System.Net;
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
        [DataRow("/assets/app.css")]
        [DataRow("/assets/logo.svg")]
        [DataRow("/")]
        public async Task Get_SpaFile_IsCompressedForABrowserThatAcceptsIt(string path)
        {
            HttpResponseMessage response = await GetAsync(path, acceptCompression: true);

            response.Content.Headers.ContentEncoding.Should().ContainSingle().Which.Should().BeOneOf("br", "gzip");
        }

        [TestMethod]
        public async Task Get_SpaFile_IsSentUncompressedToABrowserThatDoesNotAcceptIt()
        {
            HttpResponseMessage response = await GetAsync("/assets/app.js", acceptCompression: false);

            response.Content.Headers.ContentEncoding.Should().BeEmpty();
        }

        [TestMethod]
        public async Task Get_ApiResponse_IsNeverCompressed()
        {
            HttpResponseMessage response = await GetAsync("/api/donation/v1/Project", acceptCompression: true);

            response.StatusCode.Should().Be(HttpStatusCode.OK);
            response.Content.Headers.ContentType!.MediaType.Should().Be("application/json");
            response.Content.Headers.ContentEncoding.Should().BeEmpty();
            (await response.Content.ReadAsStringAsync(TestContext.CancellationToken)).Should().Be("{\"projects\":[]}");
        }

        private async Task<HttpResponseMessage> GetAsync(string path, bool acceptCompression)
        {
            using HttpRequestMessage request = new(HttpMethod.Get, path);
            if (acceptCompression)
            {
                request.Headers.AcceptEncoding.Add(new StringWithQualityHeaderValue("br"));
                request.Headers.AcceptEncoding.Add(new StringWithQualityHeaderValue("gzip"));
            }

            return await _browser.SendAsync(request, TestContext.CancellationToken);
        }
    }
}

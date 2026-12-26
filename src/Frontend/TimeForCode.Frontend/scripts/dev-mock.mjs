/**
 * `npm run dev:mock`: the Vite dev server with a sample API instead of the local stack, so the public pages can be
 * seen with enough projects for paging, search and the language filter. Signed out only; nothing is stored.
 *
 * The sample API listens on its own port, so it never clashes with the stack, and `vite.config.ts` sends every proxied
 * route there while `MOCK_API_URL` is set. Ctrl+C stops both.
 */
// TODO(#262): remove this script, `dev:mock` in package.json, `MOCK_API_URL` in vite.config.ts and its docs once the
// seeder gives the local stack enough projects.
import { createServer as createHttpServer } from 'node:http'
import { createServer as createViteServer } from 'vite'

const port = 8090
/** Long enough to see the loading states. */
const delayMs = 400

const repos = [
  ['dotnet/runtime', 'C#', '.NET is a cross-platform runtime for cloud, mobile, desktop, and IoT apps.', 16000, 7000],
  ['dotnet/aspnetcore', 'C#', 'ASP.NET Core is a cross-platform .NET framework for building modern cloud-based web applications.', 36000, 3000],
  ['dotnet/vscode-csharp', 'TypeScript', 'Official C# support for Visual Studio Code.', 2900, 1200],
  ['golang/go', 'Go', 'The Go programming language.', 125000, 9000],
  ['kubernetes/kubernetes', 'Go', 'Production-Grade Container Scheduling and Management.', 112000, 2500],
  ['hashicorp/terraform', 'Go', 'Terraform enables you to safely and predictably create, change, and improve infrastructure.', 43000, 1800],
  ['rust-lang/rust', 'Rust', 'Empowering everyone to build reliable and efficient software.', 99000, 11000],
  ['tokio-rs/tokio', 'Rust', 'A runtime for writing reliable asynchronous applications with Rust.', 27000, 300],
  ['denoland/deno', 'Rust', 'A modern runtime for JavaScript and TypeScript.', 98000, 2100],
  ['microsoft/TypeScript', 'TypeScript', 'TypeScript is a superset of JavaScript that compiles to clean JavaScript output.', 101000, 5000],
  ['vitejs/vite', 'TypeScript', "Next generation frontend tooling. It's fast!", 69000, 600],
  ['TanStack/router', 'TypeScript', 'Fully typesafe router for React and Solid with built-in caching.', 9000, 400],
  ['facebook/react', 'JavaScript', 'The library for web and native user interfaces.', 230000, 900],
  ['nodejs/node', 'JavaScript', 'Node.js JavaScript runtime.', 108000, 1600],
  ['expressjs/express', 'JavaScript', 'Fast, unopinionated, minimalist web framework for node.', 65000, 150],
  ['python/cpython', 'Python', 'The Python programming language.', 64000, 9000],
  ['django/django', 'Python', 'The Web framework for perfectionists with deadlines.', 81000, 300],
  ['pallets/flask', 'Python', 'The Python micro framework for building web applications.', 68000, 10],
  ['spring-projects/spring-boot', 'Java', 'Spring Boot helps you to create Spring-powered, production-grade applications and services.', 75000, 400],
  ['elastic/elasticsearch', 'Java', 'Free and Open Source, Distributed, RESTful Search Engine.', 70000, 5000],
  ['JetBrains/kotlin', 'Kotlin', 'The Kotlin Programming Language.', 49000, 200],
  ['laravel/framework', 'PHP', 'The Laravel Framework.', 32000, 30],
  ['rails/rails', 'Ruby', 'Ruby on Rails.', 56000, 800],
  ['apple/swift', 'Swift', 'The Swift Programming Language.', 67000, 7000],
  ['flutter/flutter', 'Dart', 'Flutter makes it easy and fast to build beautiful apps for mobile and beyond.', 166000, 12000],
  ['torvalds/linux', 'C', 'Linux kernel source tree.', 180000, 0],
  ['git/git', 'C', 'Git Source Code Mirror.', 52000, 0],
  ['microsoft/terminal', 'C++', 'The new Windows Terminal and the original Windows console host.', 95000, 2000],
  ['godotengine/godot', 'C++', 'Godot Engine, multi-platform 2D and 3D game engine.', 90000, 9000],
  ['someone/no-description', null, null, 3, 1],
]

const projects = repos.map(([fullName, language, description, stargazersCount, openIssuesCount], index) => {
  const [ownerLogin, name] = fullName.split('/')
  return {
    id: String(index + 1),
    name,
    fullName,
    description,
    githubUrl: `https://github.com/${fullName}`,
    language,
    ownerLogin,
    ownerAvatarUrl: `https://avatars.githubusercontent.com/${ownerLogin}`,
    stargazersCount,
    openIssuesCount,
  }
})

const json = (response, status, body) => {
  setTimeout(() => {
    response.writeHead(status, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify(body))
  }, delayMs)
}

/** One page of the projects, filtered as the Donation API does. */
const projectPage = (query) => {
  const pageNumber = Number(query.get('pageNumber') ?? 1)
  const pageSize = Number(query.get('pageSize') ?? 20)
  const text = query.get('searchText')?.toLowerCase()
  const language = query.get('language')
  const matches = projects.filter(
    (project) =>
      (!language || project.language === language) &&
      (!text || [project.name, project.fullName, project.description ?? ''].some((value) => value.toLowerCase().includes(text))),
  )
  return { projects: matches.slice((pageNumber - 1) * pageSize, pageNumber * pageSize), totalCount: matches.length, pageNumber, pageSize }
}

/** Paths as the dev server's proxy sends them, after its rewrite of `/api/donation/` and `/api/reporting/`. */
const handle = (request, response) => {
  const url = new URL(request.url, 'http://localhost')
  if (url.pathname === '/bff/session') return json(response, 401, {})
  if (url.pathname === '/api/v1/Project') return json(response, 200, projectPage(url.searchParams))
  if (url.pathname === '/api/v1/reporting/statistics') return json(response, 200, { totalHoursLogged: 1280, organizationsSupported: 7 })
  if (/^\/api\/v1\/reporting\/project\/[^/]+\/public-summary$/.test(url.pathname)) {
    return json(response, 200, { hoursReceived: 120, hoursLogged: 45, progressPercentage: 38, donorCount: 3, contributorCount: 5 })
  }
  return json(response, 404, { title: 'Not in the sample API' })
}

createHttpServer(handle).listen(port, 'localhost')
process.env.MOCK_API_URL = `http://localhost:${port}`

const vite = await createViteServer()
await vite.listen()
vite.printUrls()
console.log(`  Sample API on ${process.env.MOCK_API_URL}, instead of the local stack`)

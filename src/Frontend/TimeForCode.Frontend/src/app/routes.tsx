import type { RouteObject } from 'react-router'
import { HomePage } from '@/features/home/HomePage'
import { projectsLoader } from '@/features/projects/projects'
import { messages } from '@/messages/en'
import { AppShell } from './AppShell'

/**
 * Home is part of the first download. Every other page is its own chunk (`lazy`); its loader stays in the first
 * download, so the code and the data of a page are fetched at the same time.
 *
 * A function, because React Router changes the route objects it loads lazily; each router needs its own.
 */
export function createRoutes(): RouteObject[] {
  return [
    {
      Component: AppShell,
      children: [
        { index: true, Component: HomePage },
        {
          path: 'projects',
          loader: projectsLoader,
          lazy: { Component: async () => (await import('@/features/projects/ProjectsPage')).ProjectsPage },
          hydrateFallbackElement: <output>{messages.pageLoading}</output>,
        },
      ],
    },
  ]
}

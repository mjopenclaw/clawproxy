import { MetadataRoute } from 'next'

const baseUrl = 'https://clawproxy.world'

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/requests`,
      lastModified: new Date(),
      changeFrequency: 'hourly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/create`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
  ]

  // In production, you would fetch dynamic request IDs from your API
  // const requests = await getRequests()
  // const dynamicPages = requests.map((request) => ({
  //   url: `${baseUrl}/requests/${request.id}`,
  //   lastModified: new Date(request.updatedAt),
  //   changeFrequency: 'daily' as const,
  //   priority: 0.7,
  // }))

  return [...staticPages]
}

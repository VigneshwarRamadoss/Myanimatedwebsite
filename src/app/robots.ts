import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/api/', '/go/', '/_next/'],
        },
        sitemap: 'https://vicky.dev/sitemap.xml',
    };
}

// app/api/revalidate/route.js
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

export async function POST(request) {
    const secret = request.headers.get('x-revalidate-secret');
    const expectedSecret = process.env.REVALIDATION_SECRET;

    console.log('🔐 Revalidation request received');
    console.log('Secret provided:', secret ? 'Yes' : 'No');
    console.log('Secret matches:', secret === expectedSecret);

    // Check for secret
    if (!secret || secret !== expectedSecret) {
        console.log('❌ Invalid secret');
        return NextResponse.json(
            { message: 'Invalid token' },
            { status: 401 }
        );
    }

    try {
        const body = await request.json();
        const { tag, path, action } = body;

        console.log('📦 Request body:', { tag, path, action });

        // Revalidate the sitemap
        if (tag === 'sitemap') {
            console.log('🔄 Revalidating sitemap...');

            // Revalidate the sitemap route
            revalidatePath('/sitemap.xml');

            // Also revalidate the blog pages that might have changed
            revalidatePath('/blog');
            revalidatePath('/blog/[slug]', 'page');

            // If you have a dynamic sitemap route
            revalidatePath('/sitemap');

            console.log('✅ Sitemap revalidation triggered');
        }

        // Revalidate blog pages
        if (path) {
            revalidatePath(path);
        }

        console.log('✅ Revalidation successful');

        return NextResponse.json({
            revalidated: true,
            now: Date.now(),
            tag: tag || 'sitemap',
            path: path || '/sitemap.xml'
        });
    } catch (err) {
        console.error('❌ Revalidation error:', err);
        return NextResponse.json(
            {
                message: 'Error revalidating',
                error: err.message
            },
            { status: 500 }
        );
    }
}
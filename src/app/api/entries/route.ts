export async function GET() {
    // TODO call the database return all records as JSON
    return new Response('ok-json', {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
    });
}
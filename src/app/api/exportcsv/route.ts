export async function GET() {
    // TODO call the database return all records as CSV
    return new Response('ok-csv', {
        status: 200,
        headers: { 'Content-Type': 'application/csv' }
    });
}
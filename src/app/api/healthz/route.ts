export async function GET(request: Request) {
    const message = { message: "OK"}

    return new Response(JSON.stringify(message), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
    });
}
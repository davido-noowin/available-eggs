export async function POST() {
    // TODO submit the form data and input it into the database
    // post has request parameters 
    // respond with the id on success
        return new Response('ok-submit', {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
    });
}
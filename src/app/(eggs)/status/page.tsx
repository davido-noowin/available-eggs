export const metadata = {
    title: "Status",
}


export default async function Status() {
    const res = await fetch('http://localhost/api/healthz')
    const data = await res.json();

    return (
        <div>
            status page
            {data}
        </div>
    )
}
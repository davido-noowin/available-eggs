import Image from "next/image"

export const metadata = {
    title: "Page Not Found",
}

export default function NotFound() {
    return (
        <div>
            <h2>Page Not Found</h2>
            <Image
                className=""
                src="/images/not-found-img.jpg"
                width={300}
                height={300}
                alt="Page Not Found"
                priority={true}
                title="Page Not Found"
            />
        </div>
    )
}
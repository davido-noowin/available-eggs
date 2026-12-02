import Image from "next/image"
import "../styles/not-found.css"

export const metadata = {
    title: "Page Not Found",
}

export default function NotFound() {
    return (
        <div className="not-found-container">
            <h2 className="not-found-font">Whoops! Page not found.</h2>
            <Image
                className="not-found-image"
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
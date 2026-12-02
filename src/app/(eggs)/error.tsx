'use client' // Error boundaries must be Client Components

import { useEffect } from 'react'

export default function Error({
  error,
}: {
  error: unknown
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error)
  }, [error])

  return (
    <div>
      <h2>Something went wrong!</h2>
        <p>Try again</p>
    </div>
  )
}
import React from 'react'
import { CustomImage } from './CustomImage'

export function ImageGallery() {
  const sampleImages = [
    {
      src: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=300&h=200&fit=crop",
      alt: "Hospital exterior",
      fallbackText: "Hospital image unavailable"
    },
    {
      src: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=300&h=200&fit=crop",
      alt: "Medical equipment",
      fallbackText: "Equipment image unavailable"
    },
    {
      src: "invalid-url.jpg", // This will trigger the fallback
      alt: "Sample fallback",
      fallbackText: "Custom fallback message"
    }
  ]

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">KBR Hospital Image Gallery</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sampleImages.map((image, index) => (
          <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden">
            <CustomImage
              src={image.src}
              alt={image.alt}
              fallbackText={image.fallbackText}
              className="w-full h-48 object-cover"
            />
            <div className="p-3">
              <p className="text-sm text-gray-600">{image.alt}</p>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">CustomImage Features:</h3>
        <ul className="text-sm text-gray-700 space-y-1">
          <li>• Loading state with pulse animation</li>
          <li>• Graceful error handling with custom fallback messages</li>
          <li>• Optional fallback icon display</li>
          <li>• Smooth opacity transitions</li>
          <li>• Full compatibility with standard img props</li>
        </ul>
      </div>
    </div>
  )
}
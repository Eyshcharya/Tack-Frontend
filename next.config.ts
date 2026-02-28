import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https', // Must be 'http' or 'https'
        hostname: 'example.com', // The domain name of the image host
        port: '', // Optional: specify if a non-standard port is used
        pathname: '/account123/**', // Optional: path to the images, wildcards allowed
      },
      {
        protocol: 'https',
        hostname: 'trispwvvsuilpkowawqt.supabase.co',
      },
    ],
  },
};

export default nextConfig;

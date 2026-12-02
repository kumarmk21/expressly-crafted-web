import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { pageUrl, SHARE_IMAGE_URL } from "@/config/seo";

// One owner keeps every route covered, including login and unknown paths,
// without competing canonical tags in page-level metadata.
export default function RouteMetadata() {
  const { pathname } = useLocation();
  const url = pageUrl(pathname);

  return (
    <Helmet>
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={SHARE_IMAGE_URL} />
      <meta name="twitter:image" content={SHARE_IMAGE_URL} />
    </Helmet>
  );
}
import { useState } from "react";

function CrestImage({ src, alt = "", className = "", fallback = null }) {
    const [failed, setFailed] = useState(false);

    if (!src || src === "null" || failed) {
        return fallback;
    }

    return (
        <img
            src={src}
            alt={alt}
            onError={() => setFailed(true)}
            className={className}
        />
    );
}

export default CrestImage;

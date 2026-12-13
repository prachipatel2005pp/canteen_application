import { useState } from "react";
import { Box } from "@mui/material";
import RestaurantIcon from "@mui/icons-material/Restaurant";

import { imageUrl } from "../services/api";

/**
 * Item photo with a tinted placeholder underneath. The placeholder stays
 * visible until the photo has actually decoded, so a slow or broken URL never
 * leaves an empty rectangle on the card.
 *
 * `thumb` pulls the small variant — worth ~7 KB instead of ~48 KB in list rows.
 */
export default function FoodImage({
  item,
  height = 150,
  radius = 0,
  thumb = false,
  eager = false
}) {

  const [loaded, setLoaded] = useState(false);
  const [broken, setBroken] = useState(false);

  const src = imageUrl(item.image, { thumb });
  const showImage = Boolean(src) && !broken;

  return (
    <Box
      sx={{
        position: "relative",
        height,
        borderRadius: radius,
        overflow: "hidden",
        bgcolor: "rgba(148,163,184,0.06)"
      }}
    >
      {/* placeholder layer */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          background:
            "linear-gradient(135deg, rgba(16,185,129,0.16), rgba(129,140,248,0.14))",
          opacity: showImage && loaded ? 0 : 1,
          transition: "opacity .25s ease"
        }}
      >
        <RestaurantIcon
          sx={{
            fontSize: height > 90 ? 34 : 18,
            color: "primary.light",
            opacity: 0.9
          }}
        />
      </Box>

      {showImage && (
        <Box
          component="img"
          className="food-photo"
          src={src}
          alt={item.item_name}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          // real intrinsic size keeps the browser from reflowing on decode
          width={thumb ? 112 : 520}
          height={thumb ? 112 : 390}
          onLoad={() => setLoaded(true)}
          onError={() => setBroken(true)}
          sx={{
            position: "relative",
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            opacity: loaded ? 1 : 0,
            transition:
              "opacity .35s ease, transform .45s cubic-bezier(.22,1,.36,1)"
          }}
        />
      )}
    </Box>
  );
}

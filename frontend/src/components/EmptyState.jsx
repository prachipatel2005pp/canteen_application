import { Box, Typography } from "@mui/material";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  dense = false
}) {
  return (
    <Box
      className="animate-fade-up"
      sx={{
        py: dense ? 4 : 7,
        px: 3,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: 1
      }}
    >
      {Icon && (
        <Box
          className="animate-float"
          sx={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            bgcolor: "rgba(148,163,184,0.10)",
            border: "1px solid",
            borderColor: "divider",
            mb: 1
          }}
        >
          <Icon sx={{ fontSize: 26, color: "text.secondary" }} />
        </Box>
      )}

      <Typography variant="subtitle1" fontWeight={700}>
        {title}
      </Typography>

      {description && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ maxWidth: 380 }}
        >
          {description}
        </Typography>
      )}

      {action && <Box mt={2}>{action}</Box>}
    </Box>
  );
}

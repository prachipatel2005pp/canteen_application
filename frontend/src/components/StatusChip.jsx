import { Chip } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import ScheduleIcon from "@mui/icons-material/Schedule";

const CONFIG = {
  Pending: { color: "warning", Icon: ScheduleIcon },
  Completed: { color: "success", Icon: CheckCircleIcon },
  Cancelled: { color: "error", Icon: CancelIcon }
};

export default function StatusChip({ status, size = "small" }) {

  const { color, Icon } = CONFIG[status] || CONFIG.Pending;

  return (
    <Chip
      size={size}
      label={status}
      color={color}
      variant="outlined"
      icon={<Icon sx={{ fontSize: 15 }} />}
      sx={{
        bgcolor: (t) => `${t.palette[color].main}1F`,
        borderColor: (t) => `${t.palette[color].main}55`,
        color: (t) => t.palette[color].main,
        "& .MuiChip-icon": { color: "inherit", ml: 0.75 }
      }}
    />
  );
}

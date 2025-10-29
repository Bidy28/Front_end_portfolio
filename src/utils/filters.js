import moment from "moment";

export const filters = {
  timeAgo(date) {
    return moment(date).fromNow();
  },
  toDate(date) {
    return moment(date).format("DD/M/YYYY  , h:mm:ss a");
  },
};

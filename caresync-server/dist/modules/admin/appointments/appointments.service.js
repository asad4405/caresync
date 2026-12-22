import { getAppointmentsCollection } from "./appointments.model.js";
export async function listSystemAppointments(options) {
    const filter = {};
    if (options.status && options.status !== "all") {
        filter.status = options.status;
    }
    return getAppointmentsCollection()
        .find(filter)
        .sort({ createdAt: -1 })
        .limit(options.limit ?? 100)
        .toArray();
}

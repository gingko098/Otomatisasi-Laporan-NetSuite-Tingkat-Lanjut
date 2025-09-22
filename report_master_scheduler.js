/**
 * @NApiVersion 2.1
 * @NScriptType ScheduledScript
 * @author Fahri Jummadil Iqram
 */

define(["N/search", "N/task", "N/runtime"], (search, task, runtime) => {
  const execute = (context) => {
    try {
      log.audit("Master Shedule", "Starting master scheduler..");

      // ambil tanggal hari ini
      const today = new Date();
      const todayDay = today.getDay(); // 0 = Minggu, 1 = Senin, dst.
      const todayDate = today.getDate();

      //mencari laporan yang dijalankan
      const configSearch = search.create({
        type: "customrecord_report_config",
        filters: [
          // Filter untuk frekuensi harian
          ["custrecord_rc_run_frequency", "is", "DAILY"],
          "OR",
          // Filter untuk frekuensi mingguan
          ["custrecord_rc_run_frequency", "is", "WEEKLY"],
          "AND",
          ["dayofweek", "is", todayDay.toString()],
          "OR",
          // Filter untuk frekuensi bulanan
          ["custrecord_rc_run_frequency", "is", "MONTHLY"],
          "AND",
          ["dayofmonth", "is", todayDate.toString()],
        ],
        columns: ["internalid"],
      });

      const reportsToProcess = configSearch
        .run()
        .getRange({ start: 0, end: 100 });
      if (reportsToProcess.length === 0) {
        log.audit("Master Sheduler", "No reports to process today.");
        return;
      }

      log.audit(
        "Master Scheduler",
        "${reportsToProcess.length} reports found for processing."
      );

      //membuat task map/reduce untuk setia laporan
      reportsToProcess.forEach((result) => {
        const configRecordId = result.getValue("internalid");
        const mrTask = task.create({
          taskType: task.taskType.MAP_REDUCE,
          scriptId: "customscript_report_processor", // Ganti dengan ID skrip processor
          deploymentId: "customdeploy_report_processor", // opsional, ganti jika ada ID deployment
          params: {
            custscript_report_config_id: configRecordId, // mengirim ID record sebagai parameter
          },
        });
        const taskId = mrTask.submit();
        log.audit(
          "Task Submitted",
          "Report config ID: ${configRecordId}, Task ID: ${taskId}"
        );
      });
    } catch (e) {
      log.error("Master Scheduler Error", e.toString());
    }
  };
  return {
    execute,
  };
});

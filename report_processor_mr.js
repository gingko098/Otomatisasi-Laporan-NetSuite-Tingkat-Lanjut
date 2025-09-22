/**
 * @NApiVersion 2.1
 * @NScriptType MapReduceScript
 * @author Fahri Jummadil Iqram
 */

define(["N/search", "N/email", "N/file", "N/render", "N/runtime", "N/record"], (
  search,
  email,
  file,
  render,
  runtime,
  record
) => {
  const getInputData = (context) => {
    const configId = runtime
      .getCurrentScript()
      .getParameter({ name: "custscript_report_config_id" });
    return [configId]; // Mengembalikan array dengan satu elemen ID konfigurasi
  };

  const map = (context) => {
    try {
      const configId = context.value;
      log.audit(
        "Processing Report",
        `Starting to process configuration ID: ${configId}`
      );
      const configRecord = record.load({
        type: "customrecord_report_config",
        id: configId,
      });

      const savedSearchId = configRecord.getValue({
        fieldId: "custrecord_rc_search_id",
      });
      const recipients = configRecord
        .getValue({ fieldId: "custrecord_rc_recipients" })
        .split(",");
      const fileType = configRecord.getValue({
        fieldId: "custrecord_rc_file_type",
      });
      const templateId = configRecord.getValue({
        fieldId: "custrecord_rc_template",
      });
      const reportName = configRecord.getValue({
        fieldId: "custrecord_rc_report_name",
      });

      // Menjalankan saved search
      const mySearch = search.load({ id: savedSearchId });
      const searchResult = mySearch.run().getRange({ start: 0, end: 1000 }); // ambil 1000 baris pertama

      if (searchResult.length === 0) {
        log.audit("No Data", `No data found for search ID: ${savedSearchId}`);
        return;
      }
      // Membuat file laporan
      let reportFile;
      if (fileType === "PDF") {
        // Proses PDF menggunakan template
        const renderer = render.create();
        const templateFile = file.load({ id: templateId });
        renderer.templateContent = templateFile.getContents();
        renderer.addSearchResults({ searchResult: mySearch.run() });

        reportFile = renderer.renderAsPdf();
        reportFile.name = `${reportName}.pdf`;
      } else {
        // Asunmsi CSV
        let csvContent = "Customer Amount\n";
        searchResult.forEach((result) => {
          const customer = result.getValue({ name: "entity" });
          const amount = result.getValue({ name: "amountremaining" }) || 0;
          csvContent += `${customer},${amount}\n`;
        });

        reportFile = file.create({
          name: `${reportName}.csv`,
          fileType: file.Type.CSV,
          contents: csvContent,
        });
      }

      // Mengirim email dengan lampiran
      email.send({
        author: -5, // -5 adalah ID sistem untuk "System"
        recipients: recipients,
        subject: `Laporan: ${reportName} - ${new Date().toLocaleDateString()}`,
        body: `Berikut terlampir laporan ${reportName} yang sudah diperbarui.`,
        attachments: [reportFile],
      });

      // perbarui record konfigurasi dengan tanggal terakhir dijalankan
      record.submitFields({
        type: "customrecord_report_config",
        id: configId,
        values: {
          custrecord_rc_last_run: new Date(),
        },
      });

      log.audit("Email Sent", `Report ${reportName} sent successfullt`);
    } catch (e) {
      log.error("Map Stage Error", `ID ${context.key}: ${e.toString()}`);
      // tambahkan logika untuk mengirim email notifikasi ke admin jika terjadi error
    }
  };

  const summarize = (summary) => {
    log.audit(
      "Summary",
      `Total tasks processed: ${summary.inputSummary.keys.length}`
    );
    summary.mapSummary.errors.iterator().each((key, error) => {
      log.error(
        "Map Stage Error",
        `Key: ${key}, Error: ${JSON.stringify.error}`
      );
      return true;
    });
    log.audit("Summary", "Map/Reduce script has completed execution.");
  };

  return {
    getInputData,
    map,
    summarize,
  };
});

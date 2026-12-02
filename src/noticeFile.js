export const noticeFileAccept = ".pdf,.txt,application/pdf,text/plain";
const maxFileBytes = 10 * 1024 * 1024;
const maxPdfPages = 50;

export async function readNoticeFile(file) {
  const extension = file.name.toLowerCase().split(".").pop();
  if (extension !== "pdf" && extension !== "txt") return { error: "format" };
  if (file.size > maxFileBytes) return { error: "size" };

  const result = extension === "pdf" ? await readPdf(file) : { text: await file.text() };
  if (result.error) return result;
  const text = result.text.trim();
  return /[\p{L}\p{N}]/u.test(text) ? { text } : { error: "empty" };
}

async function readPdf(file) {
  const [{ getDocument, GlobalWorkerOptions }, { default: workerUrl }] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  GlobalWorkerOptions.workerSrc = workerUrl;
  const task = getDocument({ data: await file.arrayBuffer(), isEvalSupported: false });

  try {
    const pdf = await task.promise;
    if (pdf.numPages > maxPdfPages) return { error: "pages" };

    const pages = [];
    for (let index = 1; index <= pdf.numPages; index += 1) {
      const page = await pdf.getPage(index);
      const { items } = await page.getTextContent();
      pages.push(items.map(item => "str" in item ? item.str + (item.hasEOL ? "\n" : "") : "").join(""));
    }
    return { text: pages.join("\n\n") };
  } finally {
    await task.destroy();
  }
}

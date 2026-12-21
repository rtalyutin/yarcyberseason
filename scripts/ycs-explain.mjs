import { ExplainError, help, parseOptions } from './explain/options.mjs';
import { explain, exitCodes } from './explain/report.mjs';
import { formatReport } from './explain/format.mjs';

const args = process.argv.slice(2);
try {
  const options = parseOptions(args);
  if (options.help) {
    console.log(help);
  } else {
    const report = await explain(options);
    console.log(options.json ? JSON.stringify(report) : formatReport(report));
    process.exitCode = exitCodes[report.status];
  }
} catch (error) {
  // File names, snapshot bodies, provider errors and stack traces may contain private data.
  const { code, message } =
    error instanceof ExplainError
      ? error
      : new ExplainError(
          'inspection_failed',
          'Не удалось проверить данные. Проверьте каталог и зависимости.',
        );
  if (args.includes('--json'))
    console.log(JSON.stringify({ schemaVersion: 1, status: 'error', error: { code, message } }));
  else console.error(code + ' · ' + message);
  process.exitCode = exitCodes.error;
}

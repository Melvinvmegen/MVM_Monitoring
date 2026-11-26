import fs from "node:fs";

/**
 * Le stack Swarm passe les docker secrets sous forme de chemin (BASIC_AUTH_PASSWORD=/run/secrets/...) : on lit alors le fichier.
 * Un secret déclaré mais non monté ou vide fait échouer le démarrage plutôt que de retomber sur une valeur de dev publique.
 * @param {string} name
 */
const optionalEnv = (name) => {
  const value = process.env[name];
  if (!value?.startsWith("/run/secrets/")) return value;
  const secret = fs.existsSync(value) ? fs.readFileSync(value, "utf8").trim() : "";
  if (!secret) throw new Error(`${name} : docker secret ${value} absent ou vide`);
  return secret;
};

export default {
  constants: {
    web: {
      port: optionalEnv("PORT") || 3000,
      host: optionalEnv("HOST") || "0.0.0.0",
      logFormat: optionalEnv("LOG_FORMAT") || "dev",
    },
  },
  basicAuth: {
    username: optionalEnv("BASIC_AUTH_USERNAME") || 'mvm',
    password: optionalEnv("BASIC_AUTH_PASSWORD") || 'password'
  },
  logger: {
    json: !!optionalEnv("LOGGER_JSON"),
    translateTime: optionalEnv("LOGGER_TRANSLATE_TIME") || "SYS:HH:MM:ss",
    ignore: optionalEnv("LOGGER_IGNORED_FIELDS") || "reqId,http",
    minimumLevel: optionalEnv("LOGGER_MIN_LEVEL") || "info",
  },
  monitoringDashboard: {
    baseUrl: process.env.MONITORING_DASHBOARD_BASE_URL || "https://www.monitoring-dashboard.melvinvmegen.com",
    localUrl: process.env.CADVISOR_LOCAL_URL,
  },
  cAdvisor: {
    apiVersion: process.env.CADVISOR_API_VERSION || "v1.3"
  }
}
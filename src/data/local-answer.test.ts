import { describe, expect, it } from "vitest";
import { answerLocally } from "./local-answer";

describe("answerLocally: las 6 preguntas del recorrido de la demo", () => {
  it("1. ¿Qué pasó el 10 de febrero? → la caída y el pico del día", () => {
    const { text, queries } = answerLocally("¿Qué pasó el 10 de febrero?", "2026-02-10");
    expect(queries).toEqual(["Resumen del mar 10 feb"]);
    for (const part of ["15:25", "16:41", "5.739.458", "1.600.223", "−72,1 %", "1 h 16 min", "severidad alta", "5.767.000", "15:18"]) {
      expect(text).toContain(part);
    }
  });

  it("2. ¿A qué hora hay más tiendas visibles? → 17:00", () => {
    const { text, queries } = answerLocally("¿A qué hora hay más tiendas visibles?", null);
    expect(queries).toEqual(["Perfil por hora del periodo"]);
    expect(text).toContain("las 17:00, con 5.247.763 en promedio");
  });

  it("3. ¿Cuál fue el pico máximo? → 6.198.472 el vie 6 feb a las 16:01", () => {
    const { text, queries } = answerLocally("¿Cuál fue el pico máximo?", null);
    expect(queries).toEqual(["Resumen del periodo"]);
    expect(text).toContain("6.198.472 tiendas visibles, el vie 6 feb a las 16:01");
  });

  it("4. ¿Cuántas caídas hubo? → las 3", () => {
    const { text, queries } = answerLocally("¿Cuántas caídas hubo?", null);
    expect(queries).toEqual(["Caídas detectadas"]);
    expect(text).toContain("Se detectaron 3 caídas en todo el periodo");
    for (const part of [
      "jue 5 feb, de 21:09", "(7 min)", "−36,1 %",
      "dom 8 feb, de 18:32", "(10 min)", "−46,1 %",
      "mar 10 feb, de 15:25", "(1 h 16 min)", "−72,1 %",
    ]) {
      expect(text).toContain(part);
    }
  });

  it("5. ¿Qué día tuvo menos tiendas? → el lun 2 feb, y avisa del día incompleto", () => {
    const { text, queries } = answerLocally("¿Qué día tuvo menos tiendas?", null);
    expect(queries).toEqual(["Resumen por día"]);
    expect(text).toContain("entre los días completos");
    expect(text).toContain("lun 2 feb (2.620.567)");
    expect(text).toContain("mié 11 feb está incompleto");
    expect(text).toContain("2.462.669");
  });

  it("6. Compara el sábado 7 con el domingo 8 → promedios, picos y la caída del domingo", () => {
    const { text, queries } = answerLocally("Compara el sábado 7 con el domingo 8", null);
    expect(queries).toEqual(["Comparación del sáb 7 feb y el dom 8 feb"]);
    for (const part of ["3.480.623", "2.741.441", "5.738.300", "4.969.210", "El dom 8 feb hubo 1 caída", "−46,1 %"]) {
      expect(text).toContain(part);
    }
  });
});

describe("answerLocally: impacto en horas-tienda", () => {
  it("¿Cuánto costó la caída del 10 de febrero? → 4,4 M de horas-tienda, el 93 % del total", () => {
    const { text, queries } = answerLocally("¿Cuánto costó la caída del 10 de febrero?", null);
    expect(queries).toEqual(["Caídas del mar 10 feb"]);
    for (const part of ["≈ 4,4 M de horas-tienda", "−72,1 %", "1 h 16 min", "93 %", "≈ 4,7 M"]) {
      expect(text).toContain(part);
    }
  });

  it("¿Cuál fue la caída más cara? → la del mar 10 feb, y las otras dos con su peso", () => {
    const { text, queries } = answerLocally("¿Cuál fue la caída más cara?", null);
    expect(queries).toEqual(["Caídas detectadas"]);
    for (const part of ["La más cara fue la del mar 10 feb", "≈ 4,4 M de horas-tienda", "93 %", "jue 5 feb ≈ 145 mil", "dom 8 feb ≈ 200 mil"]) {
      expect(text).toContain(part);
    }
  });

  it.each([["¿Qué impacto tuvieron las caídas?"], ["¿Cuántas horas tienda se perdieron?"], ["¿Cuál fue la peor caída?"]])(
    "%s → responde con horas-tienda",
    (question) => {
      expect(answerLocally(question, null).text).toContain("horas-tienda");
    },
  );

  it("un día sin caídas no inventa costo", () => {
    expect(answerLocally("¿Cuánto costó el 2?", null).text).toContain("no hubo horas-tienda perdidas");
  });

  it("Dame un resumen ejecutivo → pico, hora más fuerte, 3 caídas y la más cara con su peso", () => {
    const { text, queries } = answerLocally("Dame un resumen ejecutivo", null);
    expect(queries).toEqual(["Resumen del periodo", "Caídas detectadas"]);
    for (const part of ["6.198.472", "16:01", "17:00", "Se detectaron 3 caídas", "≈ 4,7 M", "mar 10 feb", "93 % del total"]) {
      expect(text).toContain(part);
    }
    expect(answerLocally("Resumen del periodo", "2026-02-10").queries).toEqual(["Resumen del periodo", "Caídas detectadas"]);
  });
});

describe("answerLocally: fechas y filtro", () => {
  it("si la pregunta no trae fecha usa el filtro del tablero", () => {
    expect(answerLocally("¿Cuántas caídas hubo?", "2026-02-10").queries).toEqual(["Caídas del mar 10 feb"]);
    expect(answerLocally("¿Cuál fue el pico?", "2026-02-10").text).toContain("5.767.000");
  });

  it("la fecha de la pregunta manda sobre el filtro", () => {
    expect(answerLocally("¿Cuántas caídas hubo el 8?", "2026-02-10").queries).toEqual(["Caídas del dom 8 feb"]);
  });

  it.each([
    ["¿Qué pasó el 10 de febrero?"],
    ["¿Qué pasó el 10?"],
    ["¿Qué pasó el martes 10?"],
    ["¿Qué pasó el 2026-02-10?"],
    ["¿QUE PASO EL DIA 10?"],
  ])("entiende la fecha en %s", (question) => {
    expect(answerLocally(question, null).queries).toEqual(["Resumen del mar 10 feb"]);
  });

  it("responde el valor en un momento, o por qué no hay medición", () => {
    const value = answerLocally("¿Cuántas tiendas había a las 15:30?", "2026-02-10");
    expect(value.queries).toEqual(["Valor el mar 10 feb a las 15:30"]);
    expect(value.text).toContain("1.830.805");
    expect(value.text).toContain("dentro de una caída");
    expect(answerLocally("¿Y el 9 a las 3 de la mañana?", null).text).toContain("no hay medición");
  });

  it("una fecha fuera de la muestra no inventa datos", () => {
    const { text, queries } = answerLocally("¿Qué pasó el 20 de febrero?", null);
    expect(text).toContain("solo cubre del 1 al 11 de febrero");
    expect(queries).toEqual([]);
  });
});

describe("answerLocally: lo que no sabe", () => {
  it.each([["¿Qué tiendas se cayeron?"], ["¿Cómo estuvo Bogotá?"], ["¿En qué ciudad hubo más tiendas?"]])(
    "%s → dice que la muestra no lo trae",
    (question) => {
      const { text, queries } = answerLocally(question, null);
      expect(text).toContain("No hay datos por tienda, ciudad ni país");
      expect(queries).toEqual([]);
    },
  );

  it("si preguntan la causa, dice que no la tiene y cuenta lo que midió", () => {
    const { text } = answerLocally("¿Por qué se cayó?", "2026-02-10");
    expect(text).toContain("La muestra no trae las causas");
    expect(text).toContain("Se detectó 1 caída");
  });

  it("si no entiende, resume el filtro actual y sugiere 3 preguntas", () => {
    const { text, queries } = answerLocally("hola", "2026-02-02");
    expect(queries).toEqual(["Resumen del lun 2 feb"]);
    expect(text).toContain("2.620.567");
    expect(text.match(/«/g)).toHaveLength(3);
  });

  it("no falla con un filtro que no está en la muestra", () => {
    expect(answerLocally("resumen", "2026-03-01").queries).toEqual(["Resumen del periodo"]);
  });
});

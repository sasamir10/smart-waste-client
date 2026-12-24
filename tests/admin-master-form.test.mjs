import assert from "node:assert/strict";
import test from "node:test";
import {
  buildMasterInput,
  initialMasterValues,
} from "../lib/admin-master-form.ts";

test("category form validates prices and preserves existing image metadata", () => {
  const record = {
    id: "category",
    name: "Paper",
    description: "Paper waste",
    acceptedExamples: ["Paper"],
    pricePerKg: "12.30",
    isActive: true,
    image: {
      publicId: "paper",
      url: "https://example.com/paper.jpg",
      width: 320,
    },
  };
  const values = initialMasterValues(record);
  assert.equal(
    buildMasterInput("categories", { ...values, price: "-1" }, record).error !==
      undefined,
    true,
  );
  assert.equal(
    buildMasterInput("categories", { ...values, price: "1.001" }, record)
      .error !== undefined,
    true,
  );
  const result = buildMasterInput(
    "categories",
    { ...values, price: "15.00" },
    record,
  );
  assert.equal(result.input.pricePerKg, "15.00");
  assert.deepEqual(result.input.image, record.image);
});

test("area and center forms validate their required fields", () => {
  const values = initialMasterValues();
  assert.ok(buildMasterInput("areas", { ...values, name: "North" }).error);
  assert.deepEqual(
    buildMasterInput("areas", {
      ...values,
      name: " North ",
      cityOrDistrict: "Dhaka",
      description: "Area",
    }).input,
    {
      name: "North",
      cityOrDistrict: "Dhaka",
      description: "Area",
      isActive: true,
    },
  );
  assert.deepEqual(
    buildMasterInput("recycling-centers", { ...values, name: "Center" }).input,
    { name: "Center", isActive: true, location: null },
  );
});

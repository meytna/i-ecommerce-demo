import { yupResolver } from "@hookform/resolvers/yup";
import { TitleBar } from "@shopify/app-bridge-react";
import {
  Bleed,
  BlockStack,
  Button,
  Card,
  DataTable,
  Divider,
  Form,
  InlineGrid,
  Layout,
  Page,
  Select,
  Text,
  TextField,
} from "@shopify/polaris";
import { DeleteIcon, PlusIcon } from "@shopify/polaris-icons";
import {
  Controller,
  SubmitHandler,
  useFieldArray,
  useForm,
} from "react-hook-form";
import * as yup from "yup";

enum DiscountType {
  NONE = "none",
  PERCENTAGE = "percentage",
  FIXED_AMOUNT = "fixed_amount",
  EACH = "each",
}

interface IFormData {
  campaign: string;
  title: string;
  description?: string;
  options: {
    title: string;
    subTitle?: string;
    label?: string;
    quantity: number;
    discountType?: DiscountType;
    amount?: number;
  }[];
}

const schema = yup.object().shape({
  campaign: yup.string().trim().required("Campaign is required"),
  title: yup.string().trim().required("Title is required"),
  options: yup
    .array()
    .of(
      yup.object().shape({
        title: yup.string().trim().required("Title is required"),
        quantity: yup
          .number()
          .required("Quantity is required")
          .moreThan(0, "Quantity must be greater than 0"),
        discountType: yup.string().oneOf(Object.values(DiscountType)),
        amount: yup.number().when("discountType", {
          is: (val: DiscountType) => val !== DiscountType.NONE,
          then: (schema) =>
            schema
              .required("Amount is required")
              .moreThan(0, "Amount must be greater than 0"),
          otherwise: (schema) => schema.notRequired(),
        }),
      }),
    )
    .required()
    .min(1, "At least one option is required"),
});

const discountOptions = [
  { label: "None", value: DiscountType.NONE },
  { label: "% Discount", value: DiscountType.PERCENTAGE },
  { label: "Discount", value: DiscountType.FIXED_AMOUNT },
  { label: "Each", value: DiscountType.EACH },
];

const columns = ["Title", "Quantity", "Discount Type", "Amount"];

export default function AddVolume() {
  const {
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<IFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      campaign: "",
      title: "",
      description: "",
      options: [
        { title: "", quantity: 0, discountType: DiscountType.NONE },
        {
          title: "",
          quantity: 0,
          discountType: DiscountType.NONE,
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control, // control props comes from useForm (optional: if you are using FormProvider)
    name: "options", // unique name for your Field Array
  });

  const watchedOptions = watch("options");

  const tableRows = watchedOptions?.map((option) => [
    option.title,
    option.quantity.toString(),
    discountOptions.find((dis) => dis.value === option.discountType)?.label ||
      "",
    option.amount?.toString() || "",
  ]);

  const onSubmit: SubmitHandler<IFormData> = async (data) => {
    window.alert(JSON.stringify(data, null, 2));
  };

  return (
    <Page
      title="Create volume discount"
      backAction={{ content: "Back", url: "/app" }}
    >
      <TitleBar title="Add Volume" />
      <Layout>
        <Layout.Section>
          <Form onSubmit={handleSubmit(onSubmit)}>
            <BlockStack gap="300">
              <Card>
                <BlockStack gap={"300"}>
                  <Text as="h1" variant="headingMd">
                    General
                  </Text>

                  <Controller
                    name="campaign"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Campaign"
                        type="text"
                        autoComplete="off"
                        error={errors.campaign?.message}
                      />
                    )}
                  />

                  <Controller
                    name="title"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Title"
                        type="text"
                        autoComplete="off"
                        error={errors.title?.message}
                      />
                    )}
                  />

                  <Controller
                    name="description"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Description"
                        type="text"
                        autoComplete="off"
                        error={errors.root?.message}
                      />
                    )}
                  />
                </BlockStack>
              </Card>
              <Card>
                <BlockStack gap="300">
                  <Text as="h1" variant="headingMd">
                    Volume discount rules
                  </Text>
                  {fields?.map((field, index) => (
                    <div key={field.id} style={{ paddingBottom: "16px" }}>
                      <Bleed marginInline={"400"}>
                        <Divider></Divider>
                        <div
                          className="option-tag"
                          style={{
                            backgroundColor: `var(--p-color-bg-fill-critical)`,
                            width: "100px",
                            padding: "8px",
                            borderRadius: "0 0 8px 0",
                            color: "white",
                          }}
                        >
                          <Text as="p" variant="headingSm" tone="inherit">
                            OPTION {index + 1}
                          </Text>
                        </div>
                      </Bleed>

                      <div style={{ display: "flex", justifyContent: "end" }}>
                        <Button
                          icon={DeleteIcon}
                          variant="plain"
                          onClick={() => remove(index)}
                        ></Button>
                      </div>

                      <InlineGrid columns={3} gap="200">
                        <Controller
                          name={`options.${index}.title` as const}
                          control={control}
                          render={({ field: _field }) => (
                            <TextField
                              {..._field}
                              label="Title"
                              type="text"
                              autoComplete="off"
                              error={errors.options?.[index]?.title?.message}
                            />
                          )}
                        />

                        <Controller
                          name={`options.${index}.subTitle` as const}
                          control={control}
                          render={({ field: _field }) => (
                            <TextField
                              {..._field}
                              label="Subtitle"
                              type="text"
                              autoComplete="off"
                            />
                          )}
                        />

                        <Controller
                          name={`options.${index}.label` as const}
                          control={control}
                          render={({ field: _field }) => (
                            <TextField
                              {..._field}
                              label="Label (optional)"
                              type="text"
                              autoComplete="off"
                            />
                          )}
                        />

                        <Controller
                          name={`options.${index}.quantity` as const}
                          control={control}
                          render={({ field: _field }) => (
                            <TextField
                              {..._field}
                              label="Quantity"
                              type="number"
                              autoComplete="off"
                              value={_field.value.toString()}
                              onChange={(value) =>
                                _field.onChange(Number(value))
                              }
                              error={errors.options?.[index]?.quantity?.message}
                            />
                          )}
                        />

                        <Controller
                          name={`options.${index}.discountType` as const}
                          control={control}
                          render={({ field: _field }) => (
                            <Select
                              {..._field}
                              label="Discount type"
                              options={discountOptions}
                            />
                          )}
                        />

                        {watchedOptions[index].discountType ==
                        DiscountType.NONE ? null : (
                          <Controller
                            name={`options.${index}.amount` as const}
                            control={control}
                            render={({ field: _field }) => (
                              <TextField
                                {..._field}
                                label="Amount"
                                type="number"
                                autoComplete="off"
                                value={_field.value?.toString()}
                                onChange={(value) =>
                                  _field.onChange(Number(value))
                                }
                                suffix={
                                  watchedOptions[index].discountType ===
                                  DiscountType.PERCENTAGE
                                    ? "%"
                                    : "$"
                                }
                                error={errors.options?.[index]?.amount?.message}
                              />
                            )}
                          />
                        )}
                      </InlineGrid>
                    </div>
                  ))}

                  {errors.options?.root?.message && (
                    <Text as="p" variant="bodyMd" tone="critical">
                      {errors.options?.root?.message}
                    </Text>
                  )}

                  <div>
                    <Bleed marginInline={"400"}>
                      <Divider></Divider>
                    </Bleed>

                    <div style={{ padding: "16px 0" }}>
                      <Button
                        fullWidth
                        variant="secondary"
                        icon={PlusIcon}
                        onClick={() =>
                          append({
                            title: "",
                            quantity: 0,
                            discountType: DiscountType.NONE,
                          })
                        }
                      >
                        Add option
                      </Button>
                    </div>
                  </div>
                </BlockStack>
              </Card>

              <Button fullWidth variant="primary" submit>
                Save
              </Button>

              <div style={{ height: "100px" }}></div>
            </BlockStack>
          </Form>
        </Layout.Section>

        <Layout.Section variant="oneThird">
          <Card>
            <BlockStack gap="200">
              <Text as="h2" variant="headingMd">
                Preview
              </Text>

              <Text as="h3" variant="headingSm" alignment="center">
                Buy more and save
              </Text>

              <Text as="p" variant="bodyMd">
                Apply for all products in store
              </Text>
              <DataTable
                hideScrollIndicator
                columnContentTypes={["text", "numeric", "numeric", "numeric"]}
                headings={columns}
                rows={tableRows}
              />
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}

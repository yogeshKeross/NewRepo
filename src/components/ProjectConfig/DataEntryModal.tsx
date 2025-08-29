"use client";

import { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Schema } from "@/store/slices/schemaSlice";

import { useAppDispatch } from "@/hooks/useAppDispatch";
import { addToast } from "@/store/slices/uiSlice";
import { useForm, Controller } from "react-hook-form";

interface DataEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  schema: Schema;
  initialData?: any;
}

// form data
type FormData = {
  [key: string]: any;
};

export function DataEntryModal({
  isOpen,
  onClose,
  onSave,
  schema,
  initialData,
}: DataEntryModalProps) {
  const dispatch = useAppDispatch();

  //init react hook form
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<FormData>();

  useEffect(() => {
    const defaultData: FormData = {};
    schema.fields.forEach((field) => {
      defaultData[field.name] =
        initialData?.[field.name] ?? field.defaultValue ?? "";
    });
    reset(defaultData);
  }, [initialData, schema, reset]);

  const onSubmit = (data: FormData) => {
    onSave(data);
    onClose();
  };

  const onInvalid = () => {
    const missingFields = Object.keys(errors).join(", ");
    dispatch(
      addToast({
        message: `Please fill in required fields: ${missingFields}`,
        type: "error",
      })
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      {/* handleSubmit to the form */}
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {initialData ? "Edit Data" : "Add Data"} for {schema.schemaName}
          </DialogTitle>
          <DialogDescription>
            Enter the data for the selected schema fields.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit, onInvalid)}>
          <div className="space-y-4">
            {schema.fields.map((field) => (
              <div key={field.name}>
                <Label htmlFor={`data-entry-${field.name}`}>
                  {field.name}{" "}
                  {field.required && (
                    <span className="text-destructive">*</span>
                  )}
                </Label>

                {field.type === "picklist" ? (
                  <Controller
                    name={field.name}
                    control={control}
                    rules={{
                      required: field.required && "This field is required",
                    }}
                    render={({ field: controllerField }) => (
                      <Select
                        onValueChange={controllerField.onChange}
                        value={controllerField.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="-- Select --" />
                        </SelectTrigger>
                        <SelectContent>
                          {field.picklistValues?.split(",").map((val) => (
                            <SelectItem key={val.trim()} value={val.trim()}>
                              {val.trim()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                ) : field.type === "boolean" ? (
                  <Controller
                    name={field.name}
                    control={control}
                    render={({ field: controllerField }) => (
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`data-entry-${field.name}`}
                          checked={controllerField.value}
                          onCheckedChange={controllerField.onChange}
                        />
                        <Label htmlFor={`data-entry-${field.name}`}>Yes</Label>
                      </div>
                    )}
                  />
                ) : (
                  <Input
                    id={`data-entry-${field.name}`}
                    type={field.type === "date" ? "date" : "text"}
                    placeholder={field.description}
                    {...register(field.name, {
                      required: field.required && "This field is required",
                      valueAsNumber:
                        field.type === "number" ||
                        field.type === "currency" ||
                        field.type === "percentage",
                    })}
                  />
                )}
                {errors[field.name] && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors[field.name]?.message?.toString()}
                  </p>
                )}
              </div>
            ))}
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={onClose} type="button">
              Cancel
            </Button>
            <Button type="submit">Save Data</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

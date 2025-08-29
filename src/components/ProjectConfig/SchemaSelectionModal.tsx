'use client'

import { useForm, Controller } from 'react-hook-form'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Schema } from '@/store/slices/schemaSlice'

interface SchemaSelectionModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (schemaIds: string[]) => void
  availableSchemas: Schema[]
  configuredSchemas: string[]
}

//form's data structure
interface FormValues {
  selectedSchemas: string[]
}

export function SchemaSelectionModal({
  isOpen,
  onClose,
  onConfirm,
  availableSchemas,
  configuredSchemas,
}: SchemaSelectionModalProps) {
  // useForm and Controller
  const { control, handleSubmit, watch, reset } = useForm<FormValues>({
    defaultValues: {
      selectedSchemas: [],
    },
  })

  const selectedSchemas = watch('selectedSchemas')

  const onSubmit = (data: FormValues) => {
    const newSchemas = data.selectedSchemas.filter(
      (id) => !configuredSchemas.includes(id)
    )
    onConfirm(newSchemas)
    reset({ selectedSchemas: [] })
  }

  //  the close handler to reset the form state
  const handleClose = () => {
    reset({ selectedSchemas: [] })
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add Schemas to Project</DialogTitle>
          <DialogDescription>
            Select the schemas you want to associate with this project.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
          {availableSchemas.length === 0 ? (
            <p className="text-muted-foreground">
              No schemas available. Please configure schemas in "Schema Config" first.
            </p>
          ) : (
            <Controller
              control={control}
              name="selectedSchemas"
              render={({ field }) => (
                <>
                  {availableSchemas.map((schema) => {
                    const isAlreadyConfigured = configuredSchemas.includes(schema.id)
                    // Checking if the current schemaId is in the array of selected values
                    const isSelected = field.value.includes(schema.id)

                    return (
                      <Card
                        key={schema.id}
                        className={isAlreadyConfigured ? 'opacity-50' : ''}
                      >
                        <CardContent className="flex items-center p-3">
                          <Checkbox
                            id={`select-schema-${schema.id}`}
                            checked={isSelected}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                field.onChange([...field.value, schema.id])
                              } else {
                                field.onChange(field.value.filter((id) => id !== schema.id))
                              }
                            }}
                            disabled={isAlreadyConfigured}
                          />
                          <div className="ml-3 flex-grow">
                            <Label
                              htmlFor={`select-schema-${schema.id}`}
                              className={`font-medium ${
                                isAlreadyConfigured ? 'cursor-not-allowed' : 'cursor-pointer'
                              }`}
                            >
                              {schema.schemaName}
                              {isAlreadyConfigured && ' (Already added)'}
                            </Label>
                            <p className="text-sm text-muted-foreground">{schema.description}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Fields: {schema.fields.map((f) => f.name).join(', ')}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </>
              )}
            />
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} disabled={selectedSchemas.length === 0}>
            Add Selected Schemas ({selectedSchemas.length})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
import {SelectEntry, TextFieldEntry} from '@bpmn-io/properties-panel';
import { useService } from 'bpmn-js-properties-panel';
import { useEffect, useState } from '@bpmn-io/properties-panel/preact/hooks';
import {getAllVariables} from "../../assignments/util";

export default function Target(props) {

    const {
        idPrefix,
        target
    } = props;

    // return entries
    const entries = [
        {
            id: idPrefix + '-variable',
            component: Variable,
            idPrefix,
            target
        },
        {
            id: idPrefix + '-description',
            component: Description,
            idPrefix,
            target
        }
    ];
    return entries;
}

function Variable(props) {
    const {
        idPrefix,
        element,
        target
    } = props;

    const commandStack = useService('commandStack');
    const translate = useService('translate');
    const debounce = useService('debounceInput');

    const setValue = (value) => {
        commandStack.execute('element.updateModdleProperties', {
            element,
            moddleElement: target,
            properties: {
                variable: value
            }
        });
    };

    const getValue = (target) => {
        return target.variable;
    };

    const [variables, setVariables] = useState([]);

    useEffect(async () => {
        // Retrieve defined variables
        try {
            const definedVariables = getAllVariables(element);
            setVariables(definedVariables);

        } catch (error) {
            console.error('Error fetching variables:', error);
        }
    }, [target]);

    // Drop-down options (defined variables)
    const getOptions = () => {
        return Array.isArray(variables) ? variables.map(variable => {
            if (variable.category === 'serviceParameter' ) {  //|| variable.category === 'serviceResult') {
                // For service parameters and results, include the service name and data type
                return {
                    value: variable.name,
                    label: `${variable.name} (${variable.type}) [${variable.serviceName}]`
                };
            } else {
                // For standard variables, include just the name and data type
                return {
                    value: variable.name,
                    label: `${variable.name} (${variable.type})`
                };
            }
        }) : [];
    };

    return SelectEntry({
        element: target,
        id: idPrefix + '-variable',
        label: translate('Variable'),
        getOptions,
        getValue,
        setValue,
        debounce
    });
}

function Description(props) {
    const {
        idPrefix,
        element,
        target
    } = props;

    const commandStack = useService('commandStack');
    const translate = useService('translate');
    const debounce = useService('debounceInput');

    const setValue = (value) => {
        commandStack.execute('element.updateModdleProperties', {
            element,
            moddleElement: target,
            properties: {
                description: value
            }
        });
    };

    const getValue = (target) => {
        return target.description;
    };

    return TextFieldEntry({
        element: target,
        id: idPrefix + '-description',
        label: translate('Description'),
        getValue,
        setValue,
        debounce
    });
}
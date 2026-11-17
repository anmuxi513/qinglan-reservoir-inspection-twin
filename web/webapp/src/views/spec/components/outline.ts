// 自动生成：Element Plus 组件大纲（本地 element-plus@2.14.5 导出 + 官方文档章节）。
export interface UsageSection { desc: string; title: string }
export interface DocComponent {
  category: string; children: string[]; desc: string; en: string;
  exportName: string; key: string; usage: UsageSection[]; zh: string;
}
export interface DocCategory { components: DocComponent[]; en: string; key: string; title: string }

export const OUTLINE: DocCategory[] = [
  {
    "key": "basic",
    "title": "基础组件",
    "en": "Basic",
    "components": [
      {
        "key": "button",
        "exportName": "ElButton",
        "en": "Button",
        "zh": "按钮",
        "desc": "主次操作与状态色",
        "category": "basic",
        "children": [
          "button-group"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Use type, plain, round, dashed and circle to define Button's style."
          },
          {
            "title": "禁用状态",
            "desc": "Use disabled attribute to determine whether a button is disabled. It accepts a Boolean value."
          },
          {
            "title": "文字链接",
            "desc": ""
          },
          {
            "title": "文本按钮",
            "desc": ""
          },
          {
            "title": "图标按钮",
            "desc": "Use the icon attribute to add icon. You can find the icon list in Element Plus icon component. Adding icons to the right side of the text is achievable with an <i> tag. Custom icons can be used as well."
          },
          {
            "title": "按钮组",
            "desc": "Use tag <el-button-group> to group your buttons."
          },
          {
            "title": "加载中",
            "desc": ""
          },
          {
            "title": "尺寸",
            "desc": "Use attribute size to set additional sizes with large, small."
          },
          {
            "title": "Tag",
            "desc": ""
          },
          {
            "title": "自定义颜色",
            "desc": ""
          }
        ]
      },
      {
        "key": "border",
        "exportName": "",
        "en": "Border",
        "zh": "边框",
        "desc": "组件边框样式说明",
        "category": "basic",
        "children": [],
        "usage": [
          {
            "title": "边框样式",
            "desc": ""
          },
          {
            "title": "圆角",
            "desc": ""
          },
          {
            "title": "阴影",
            "desc": ""
          }
        ]
      },
      {
        "key": "color",
        "exportName": "",
        "en": "Color",
        "zh": "色彩",
        "desc": "主色与状态色变量",
        "category": "basic",
        "children": [],
        "usage": [
          {
            "title": "色彩体系",
            "desc": "主色、成功、警告、危险、信息五类语义色"
          }
        ]
      },
      {
        "key": "container",
        "exportName": "ElContainer",
        "en": "Container",
        "zh": "布局容器",
        "desc": "页头页尾与侧栏布局",
        "category": "basic",
        "children": [
          "aside",
          "main",
          "header",
          "footer"
        ],
        "usage": [
          {
            "title": "Common layouts",
            "desc": ""
          },
          {
            "title": "Example",
            "desc": ""
          }
        ]
      },
      {
        "key": "icon",
        "exportName": "ElIcon",
        "en": "Icon",
        "zh": "图标",
        "desc": "统一的线性图标用法",
        "category": "basic",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "通过 <el-icon> 包裹内置图标或自定义 SVG"
          },
          {
            "title": "图标集合",
            "desc": "@element-plus/icons-vue 提供常用图标"
          }
        ]
      },
      {
        "key": "layout",
        "exportName": "ElRow",
        "en": "Layout",
        "zh": "布局",
        "desc": "24 栅格与间距",
        "category": "basic",
        "children": [],
        "usage": [
          {
            "title": "Basic layout",
            "desc": "With row and col, we can easily manipulate the layout using the span attribute."
          },
          {
            "title": "Column spacing",
            "desc": "Row provides gutter attribute to specify spacings between columns, and its default value is 0."
          },
          {
            "title": "Hybrid layout",
            "desc": ""
          },
          {
            "title": "Column offset",
            "desc": "You can specify the number of column offset by setting the value of offset attribute of Col."
          },
          {
            "title": "对齐方式",
            "desc": "You can define the layout of child elements by setting justify attribute with start, center, end, space-between, space-around or space-evenly."
          },
          {
            "title": "Responsive Layout",
            "desc": ""
          }
        ]
      },
      {
        "key": "link",
        "exportName": "ElLink",
        "en": "Link",
        "zh": "链接",
        "desc": "正文内跳转与下划线",
        "category": "basic",
        "children": [],
        "usage": [
          {
            "title": "Basic",
            "desc": ""
          },
          {
            "title": "禁用",
            "desc": ""
          },
          {
            "title": "下划线",
            "desc": ""
          },
          {
            "title": "Icon",
            "desc": ""
          }
        ]
      },
      {
        "key": "text",
        "exportName": "ElText",
        "en": "Text",
        "zh": "文本",
        "desc": "字号、颜色与状态文字",
        "category": "basic",
        "children": [],
        "usage": [
          {
            "title": "Basic",
            "desc": "Use the type attribute to define Text's type."
          },
          {
            "title": "尺寸",
            "desc": "Use attribute size to set additional sizes with large, default or small."
          },
          {
            "title": "Ellipsis",
            "desc": "Pass the truncated prop to render an ellipsis when the text exceeds the width of the viewport or max-width set. line-clamp prop to render multiline ellipsis. Starting from version ^(2.14.6), isTruncated is exposed to indicate whether the text is truncated. You can use it to show a tooltip only when truncation occurs."
          },
          {
            "title": "Override",
            "desc": "Use attribute tag to override element"
          },
          {
            "title": "Mixed",
            "desc": "Text mixed component"
          }
        ]
      },
      {
        "key": "scrollbar",
        "exportName": "ElScrollbar",
        "en": "Scrollbar",
        "zh": "滚动条",
        "desc": "自定义滚动条容器",
        "category": "basic",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Use height property to set the height of the scrollbar, or if not set, it adapts according to the parent container height."
          },
          {
            "title": "横向滚动",
            "desc": "When the element width is greater than the scrollbar width, the horizontal scrollbar is displayed."
          },
          {
            "title": "滚动遮罩",
            "desc": "Scroll vertically or horizontally and change the mask mode. Each enabled mask appears only while there is more content in its direction. It disappears when that edge is reached. Masks stay hidden on axes without overflow; when both axes overflow, all four masks can appear together."
          },
          {
            "title": "最大高度",
            "desc": "The scrollbar is displayed only when the element height exceeds the max height."
          },
          {
            "title": "手动滚动",
            "desc": "Use setScrollTop and setScrollLeft methods can control scrollbar manually."
          },
          {
            "title": "无限滚动",
            "desc": "end-reached is triggered when the scrollbar reaches the end. It can be used as an infinite scroll."
          }
        ]
      },
      {
        "key": "space",
        "exportName": "ElSpace",
        "en": "Space",
        "zh": "间距",
        "desc": "行内元素统一间距",
        "category": "basic",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Using Space to provide space"
          },
          {
            "title": "Vertical layout",
            "desc": "We also provide vertical layout."
          },
          {
            "title": "Control the size of the space",
            "desc": ""
          },
          {
            "title": "Customized Size",
            "desc": ""
          },
          {
            "title": "Auto wrapping",
            "desc": "Using wrap to control line wrap"
          },
          {
            "title": "Literal type spacer",
            "desc": ""
          },
          {
            "title": "Spacer can also be VNode",
            "desc": ""
          },
          {
            "title": "对齐方式",
            "desc": "Using alignment"
          },
          {
            "title": "Fill the container",
            "desc": "Use fill to automatically fill the container with child nodes"
          }
        ]
      },
      {
        "key": "splitter",
        "exportName": "ElSplitter",
        "en": "Splitter",
        "zh": "分隔面板",
        "desc": "可拖拽分栏",
        "category": "basic",
        "children": [
          "splitter-panel"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "垂直方向",
            "desc": ""
          },
          {
            "title": "Collapsible",
            "desc": ""
          },
          {
            "title": "Disable drag",
            "desc": ""
          },
          {
            "title": "Panel size",
            "desc": ""
          },
          {
            "title": "Lazy",
            "desc": ""
          }
        ]
      },
      {
        "key": "typography",
        "exportName": "",
        "en": "Typography",
        "zh": "排版",
        "desc": "标题、段落与省略",
        "category": "basic",
        "children": [],
        "usage": [
          {
            "title": "字体",
            "desc": ""
          },
          {
            "title": "Font Convention",
            "desc": ""
          },
          {
            "title": "Font Line Height",
            "desc": ""
          }
        ]
      }
    ]
  },
  {
    "key": "config",
    "title": "配置组件",
    "en": "Config",
    "components": [
      {
        "key": "config-provider",
        "exportName": "ElConfigProvider",
        "en": "Config Provider",
        "zh": "全局配置",
        "desc": "语言、尺寸与 z-index",
        "category": "config",
        "children": [],
        "usage": [
          {
            "title": "i18n Configurations",
            "desc": "Use two attributes to provide i18n related config"
          },
          {
            "title": "Button Configurations",
            "desc": ""
          },
          {
            "title": "Link Configurations",
            "desc": ""
          },
          {
            "title": "Card Configurations",
            "desc": ""
          },
          {
            "title": "Dialog Configurations",
            "desc": ""
          },
          {
            "title": "Message Configurations",
            "desc": ""
          },
          {
            "title": "Empty Values Configurations",
            "desc": ""
          },
          {
            "title": "Table Configurations",
            "desc": ""
          }
        ]
      }
    ]
  },
  {
    "key": "form",
    "title": "表单组件",
    "en": "Form",
    "components": [
      {
        "key": "autocomplete",
        "exportName": "ElAutocomplete",
        "en": "Autocomplete",
        "zh": "自动补全",
        "desc": "输入联想与远程搜索",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "The fetch-suggestions attribute is a method that return suggested inputs. In this example, querySearch(queryString, cb) return suggestions to Autocomplete via cb(data) when suggestions are ready."
          },
          {
            "title": "自定义模板",
            "desc": "Use scoped slot to customize suggestion items. In the scope, you can access the suggestion object via the item key."
          },
          {
            "title": "远程搜索",
            "desc": ""
          },
          {
            "title": "Custom Loading",
            "desc": ""
          },
          {
            "title": "Custom Header & Footer",
            "desc": "Use slot to customize the content."
          }
        ]
      },
      {
        "key": "cascader",
        "exportName": "ElCascader",
        "en": "Cascader",
        "zh": "级联选择",
        "desc": "省市级联等多级选择",
        "category": "form",
        "children": [
          "cascader-panel"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Assigning the options attribute to an array of options renders a Cascader. The props.expandTrigger attribute defines how child options are expanded."
          },
          {
            "title": "Disabled option",
            "desc": "In this example, the first item in options array has a disabled: true field, so it is disabled. By default, Cascader checks the disabled field in each option object; if you are using another field name to indicate whether an option is disabled, you can assign it in the props.disabled attribute (see the API table below for details). And of course, field name value, label and children can also be customized in the same way."
          },
          {
            "title": "Clearable",
            "desc": ""
          },
          {
            "title": "Custom Clear Icon",
            "desc": ""
          },
          {
            "title": "Display only the last level",
            "desc": "The show-all-levels attribute defines if all levels are displayed. If it is false, only the last level is displayed."
          },
          {
            "title": "Multiple Selection",
            "desc": "When using multiple selection, all selected tags will display by default. You can set collapse-tags = true to fold selected tags. You can set max-collapse-tags to show max tags number, default 1. You can check them when mouse hover collapse text by using collapse-tags-tooltip attribute."
          },
          {
            "title": "Select any level of options",
            "desc": "Set props.checkStrictly = true to make checked state of a node not affects its parent nodes and child nodes, and then you can select any level of options."
          },
          {
            "title": "Dynamic loading",
            "desc": "Set lazy = true to use dynamic loading, and you have to specify how to load the data source by lazyload. There are two parameters of lazyload,the first parameter node is the node currently clicked, and the resolve is a callback that indicate loading is finished which must invoke. To display the status of node more accurately, you can add a leaf field (can be modified by props.leaf) to indicate whether it is a leaf node. Otherwise, it will be inferred by if has any child nodes."
          },
          {
            "title": "可过滤",
            "desc": "Adding filterable to el-cascader enables filtering. Cascader will match nodes whose label or parent's label (according to show-all-levels) includes input keyword. Of course, you can customize search logic by filter-method which accepts a function, the first parameter is node, the second is keyword, and need return a boolean value indicating whether it hits."
          },
          {
            "title": "Custom option content",
            "desc": "You can customize the content of cascader node by scoped slot. You'll have access to node and data in the scope, standing for the Node object and node data of the current node respectively."
          },
          {
            "title": "Custom suggestion item",
            "desc": ""
          },
          {
            "title": "Cascader panel",
            "desc": "Just like el-cascader, you can set alternative options by options, and enable other features by props, see the API form below for details."
          },
          {
            "title": "Custom Tag",
            "desc": "Insert customized tags into the slot of el-cascader. collapse-tags, collapse-tags-tooltip, max-collapse-tags will not work."
          },
          {
            "title": "Show Checked Strategy",
            "desc": "In multiple selection mode, you can use show-checked-strategy to control how selected values are displayed. The default strategy is child, which shows all selected child nodes. The parent strategy only shows parent nodes when all their children are selected."
          },
          {
            "title": "Click to Check Node",
            "desc": ""
          },
          {
            "title": "Custom Header & Footer",
            "desc": "Use slot to customize the content."
          },
          {
            "title": "Virtual Scroll",
            "desc": "Set virtual-scroll to true to enable virtual scrolling. You can also customize the menu height with height and node height with item-size. Default height is 204px and default item size is 34px."
          },
          {
            "title": "Custom Suggestion Width",
            "desc": ""
          }
        ]
      },
      {
        "key": "checkbox",
        "exportName": "ElCheckbox",
        "en": "Checkbox",
        "zh": "多选框",
        "desc": "多选与半选状态",
        "category": "form",
        "children": [
          "checkbox-button",
          "checkbox-group"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Define v-model(bind variable) in el-checkbox. The default value is a Boolean for single checkbox, and it becomes true when selected. Content inside the el-checkbox tag will become the description following the button of the checkbox."
          },
          {
            "title": "Disabled State",
            "desc": "Set the disabled attribute."
          },
          {
            "title": "Checkbox group",
            "desc": "checkbox-group element can manage multiple checkboxes in one group by using v-model which is bound as an Array. Inside the el-checkbox element, value is the value of the checkbox. If no content is nested in that tag, label will be rendered as the description following the button of the checkbox. value also corresponds with the element values in the array. It is selected if the specified value exists in the array, and vice versa."
          },
          {
            "title": "Options attribute",
            "desc": "Shortcut from basic el-checkbox-group usage. You can customize the alias of the options through the props attribute."
          },
          {
            "title": "半选",
            "desc": ""
          },
          {
            "title": "Minimum / Maximum items checked",
            "desc": ""
          },
          {
            "title": "按钮样式",
            "desc": "You just need to change el-checkbox element into el-checkbox-button element. We also provide size attribute."
          },
          {
            "title": "With borders",
            "desc": "The border attribute adds a border to Checkboxes."
          }
        ]
      },
      {
        "key": "color-picker-panel",
        "exportName": "ElColorPickerPanel",
        "en": "ColorPickerPanel",
        "zh": "颜色选择器面板",
        "desc": "嵌入页面的取色面板",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "ColorPickerPanel requires a string typed variable to be bound to v-model."
          },
          {
            "title": "Alpha",
            "desc": "ColorPickerPanel supports alpha channel selecting. To activate alpha selecting, just add the show-alpha attribute."
          },
          {
            "title": "Predefined colors",
            "desc": "ColorPickerPanel supports predefined color options"
          },
          {
            "title": "Border",
            "desc": ""
          },
          {
            "title": "禁用",
            "desc": ""
          }
        ]
      },
      {
        "key": "color-picker",
        "exportName": "ElColorPicker",
        "en": "Color Picker",
        "zh": "颜色选择器",
        "desc": "取色与格式切换",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "ColorPicker requires a string typed variable to be bound to v-model."
          },
          {
            "title": "Alpha",
            "desc": "ColorPicker supports alpha channel selecting. To activate alpha selecting, just add the show-alpha attribute."
          },
          {
            "title": "Predefined colors",
            "desc": "ColorPicker supports predefined color options"
          },
          {
            "title": "尺寸",
            "desc": ""
          }
        ]
      },
      {
        "key": "date-picker-panel",
        "exportName": "",
        "en": "DatePickerPanel",
        "zh": "日期选择器面板",
        "desc": "嵌入页面的日期面板",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "Enter Date",
            "desc": ""
          },
          {
            "title": "Border",
            "desc": ""
          },
          {
            "title": "禁用",
            "desc": ""
          },
          {
            "title": "类型",
            "desc": ""
          }
        ]
      },
      {
        "key": "date-picker",
        "exportName": "ElDatePicker",
        "en": "Date Picker",
        "zh": "日期选择",
        "desc": "日期、月份与范围",
        "category": "form",
        "children": [
          "date-picker-panel"
        ],
        "usage": [
          {
            "title": "Enter Date",
            "desc": "The measurement is determined by the type attribute. You can enable quick options via shortcuts property. The disabled date is set by disabledDate, which is a function."
          },
          {
            "title": "Other measurements",
            "desc": ""
          },
          {
            "title": "Date Range",
            "desc": "When in range mode, the left and right panels are linked by default. If you want the two panels to switch current months independently, you can use the unlink-panels attribute."
          },
          {
            "title": "Month Range",
            "desc": "When in range mode, the left and right panels are linked by default. If you want the two panels to switch current years independently, you can use the unlink-panels attribute."
          },
          {
            "title": "Year Range",
            "desc": "When in range mode, the left and right panels are linked by default. If you want the two panels to switch years independently, you can use the unlink-panels attribute."
          },
          {
            "title": "Quarter Range",
            "desc": "When in range mode, the left and right panels are linked by default. If you want the two panels to switch years independently, you can use the unlink-panels attribute."
          },
          {
            "title": "Single Panel",
            "desc": "By default date picker ranges have two panels. If you want one panel set the single-panel attribute."
          },
          {
            "title": "Default Value",
            "desc": ""
          },
          {
            "title": "Date Formats",
            "desc": ""
          },
          {
            "title": "Default time for start date and end date",
            "desc": "By default, the time part of start date and end date are both 00:00:00. Setting default-time can change their time respectively. It accepts an array of up to two Date objects. The first string sets the time for the start date, and the second for the end date."
          },
          {
            "title": "Set custom content of prefix",
            "desc": "Setting prefix-icon to component which you import form other .vue or generated by the render function."
          },
          {
            "title": "自定义内容",
            "desc": ""
          },
          {
            "title": "自定义图标",
            "desc": ""
          }
        ]
      },
      {
        "key": "datetime-picker",
        "exportName": "",
        "en": "DateTime Picker",
        "zh": "日期时间",
        "desc": "日期与时间组合选择",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "Date and time",
            "desc": "You can select date and time in one picker at the same time by setting type to datetime. The way to use shortcuts is the same as Date Picker."
          },
          {
            "title": "DateTime Formats",
            "desc": ""
          },
          {
            "title": "Date and time formats in dropdown panel",
            "desc": ""
          },
          {
            "title": "Date and time range",
            "desc": "You can select date and time range by setting type to datetimerange."
          },
          {
            "title": "Single Panel",
            "desc": "By default date picker ranges have two panels. If you want one panel set the single-panel attribute."
          },
          {
            "title": "Default time value for start date and end date",
            "desc": "When picking date range on the date panel with type datetimerange, 00:00:00 will be used as the default time value for start and end date. We can control it with the default-time attribute. default-time accepts an array of up to two Date objects. The first item controls time value of the start date and the second item controls time value of the end date."
          },
          {
            "title": "自定义图标",
            "desc": ""
          }
        ]
      },
      {
        "key": "form",
        "exportName": "ElForm",
        "en": "Form",
        "zh": "表单",
        "desc": "校验、布局与提交",
        "category": "form",
        "children": [
          "form-item"
        ],
        "usage": [
          {
            "title": "Basic Form",
            "desc": "In each form component, you need a form-item field to be the container of your input item."
          },
          {
            "title": "Inline Form",
            "desc": "Set the inline attribute to true and the form will be inline."
          },
          {
            "title": "对齐方式",
            "desc": "The label-position attribute decides how labels align, it can be top or left. When set to top, labels will be placed at the top of the form field."
          },
          {
            "title": "表单校验",
            "desc": "Just add the rules attribute for Form component, pass validation rules, and set prop attribute for FormItem as a specific key that needs to be validated. See more information at [async-validator](https://github.com/yiminghe/async-validator)."
          },
          {
            "title": "Custom Validation Rules",
            "desc": "Here we use status-icon to reflect validation result as an icon."
          },
          {
            "title": "Add/Delete Form Item",
            "desc": "In addition to passing all validation rules at once on the form component, you can also pass the validation rules or delete rules on a single form field dynamically."
          },
          {
            "title": "Number Validate",
            "desc": "Number Validate need a .number modifier added on the input v-model binding，it's used to transform the string value to the number which is provided by Vue."
          },
          {
            "title": "Size Control",
            "desc": "Still you can fine tune each component's size if you don't want that component to inherit its size from From or FormItem."
          },
          {
            "title": "Accessibility",
            "desc": ""
          }
        ]
      },
      {
        "key": "input",
        "exportName": "ElInput",
        "en": "Input",
        "zh": "输入框",
        "desc": "基础输入与前后缀",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "禁用",
            "desc": "Disable the Input with the disabled attribute."
          },
          {
            "title": "Clearable",
            "desc": "Make the Input clearable with the clearable attribute. After version ^(2.13.4), the clearable feature is also available for textarea type of Input."
          },
          {
            "title": "Custom Clear Icon",
            "desc": "You can customize the clear icon by setting the clear-icon attribute."
          },
          {
            "title": "Formatter",
            "desc": ""
          },
          {
            "title": "Password box",
            "desc": "Make a toggle-able password Input with the show-password attribute. Since ^(2.13.6), the password-icon slot is supported to override the default icon."
          },
          {
            "title": "Input with icon",
            "desc": "To add icons in Input, you can simply use prefix-icon and suffix-icon attributes. Also, the prefix and suffix named slots works as well."
          },
          {
            "title": "文本域",
            "desc": "Control the height by setting the rows prop."
          },
          {
            "title": "Autosize Textarea",
            "desc": ""
          },
          {
            "title": "Mixed input",
            "desc": "Use slot to distribute elements that prepend or append to Input."
          },
          {
            "title": "尺寸",
            "desc": "Add size attribute to change the size of Input. In addition to the default size, there are two other options: large, small."
          },
          {
            "title": "Limit length",
            "desc": "maxlength and minlength attributes of input, they declare a limit on the number of characters a user can input. The \"number of characters\" is measured using JavaScript string length.Setting the maxlength prop for a text or textarea type of Input can limit the length of input value, allows you to show word count by setting show-word-limit to true at the same time. In ^(2.11.5), You can set word-limit-position to outside to display the word count outside the input."
          },
          {
            "title": "Count graphemes",
            "desc": "Set count-graphemes to calculate text length. If it's set, native maxlength and minlength won't be used."
          }
        ]
      },
      {
        "key": "input-number",
        "exportName": "ElInputNumber",
        "en": "Input Number",
        "zh": "数字输入",
        "desc": "步进与范围限制",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Bind a variable to v-model in <el-input-number> element and you are set."
          },
          {
            "title": "禁用",
            "desc": "The disabled attribute accepts a boolean, and if the value is true, the component is disabled. If you just need to control the value within a range, you can add min attribute to set the minimum value and max to set the maximum value. By default, the minimum value is Number.MIN_SAFE_INTEGER."
          },
          {
            "title": "Steps",
            "desc": "Add step attribute to set the step."
          },
          {
            "title": "Step strictly",
            "desc": "The step-strictly attribute accepts a boolean. if this attribute is true, input value can only be multiple of step."
          },
          {
            "title": "精度",
            "desc": "Add precision attribute to set the precision of input value."
          },
          {
            "title": "尺寸",
            "desc": ""
          },
          {
            "title": "Controls Position",
            "desc": "Set controls-position to decide the position of control buttons."
          },
          {
            "title": "Custom Icon",
            "desc": "Use decrease-icon and increase-icon to set custom icons."
          },
          {
            "title": "With prefix and suffix",
            "desc": "Use the prefix and suffix named slots."
          },
          {
            "title": "Formatter",
            "desc": ""
          }
        ]
      },
      {
        "key": "input-tag",
        "exportName": "ElInputTag",
        "en": "Input Tag",
        "zh": "标签输入",
        "desc": "多值标签录入",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Custom Trigger",
            "desc": ""
          },
          {
            "title": "Maximum Tags",
            "desc": ""
          },
          {
            "title": "Collapse Tags",
            "desc": ""
          },
          {
            "title": "禁用",
            "desc": ""
          },
          {
            "title": "Clearable",
            "desc": ""
          },
          {
            "title": "Custom Clear Icon",
            "desc": ""
          },
          {
            "title": "Draggable",
            "desc": ""
          },
          {
            "title": "Delimiter",
            "desc": ""
          },
          {
            "title": "尺寸",
            "desc": ""
          },
          {
            "title": "Custom Tag",
            "desc": ""
          },
          {
            "title": "Custom Prefix and Suffix",
            "desc": ""
          }
        ]
      },
      {
        "key": "input-otp",
        "exportName": "ElInputOtp",
        "en": "Input OTP",
        "zh": "一次性验证码",
        "desc": "分格验证码输入",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Custom Length",
            "desc": ""
          },
          {
            "title": "类型",
            "desc": ""
          },
          {
            "title": "尺寸",
            "desc": ""
          },
          {
            "title": "Disabled & Readonly",
            "desc": ""
          },
          {
            "title": "Mask",
            "desc": ""
          },
          {
            "title": "Separator",
            "desc": ""
          },
          {
            "title": "Custom Validation",
            "desc": ""
          }
        ]
      },
      {
        "key": "mention",
        "exportName": "ElMention",
        "en": "Mention",
        "zh": "提及",
        "desc": "@ 提及与远程候选",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Props",
            "desc": ""
          },
          {
            "title": "文本域",
            "desc": ""
          },
          {
            "title": "Customize label",
            "desc": ""
          },
          {
            "title": "Load remote options",
            "desc": ""
          },
          {
            "title": "Customize trigger token",
            "desc": ""
          },
          {
            "title": "Delete as a whole",
            "desc": ""
          },
          {
            "title": "Work with form",
            "desc": ""
          }
        ]
      },
      {
        "key": "radio",
        "exportName": "ElRadio",
        "en": "Radio",
        "zh": "单选框",
        "desc": "互斥选项",
        "category": "form",
        "children": [
          "radio-button",
          "radio-group"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Creating a radio component is easy, you just need to bind a variable to Radio's v-model. It equals to the value of value of the chosen radio. The type of value is String, Number or Boolean."
          },
          {
            "title": "禁用",
            "desc": "You just need to add the disabled attribute."
          },
          {
            "title": "Radio Group",
            "desc": "Combine el-radio-group with el-radio to display a radio group. Bind a variable with v-model of el-radio-group element and set label value in el-radio. It also provides change event with the current value as its parameter."
          },
          {
            "title": "With borders",
            "desc": "The border attribute adds a border to Radios."
          },
          {
            "title": "Options attribute",
            "desc": "Shortcut from basic el-radio-group usage. You can customize the alias of the options through the props attribute."
          },
          {
            "title": "Radio Button",
            "desc": "You just need to change el-radio element into el-radio-button element. You can also set the style of the button when it is active by using fill and text-color."
          }
        ]
      },
      {
        "key": "rate",
        "exportName": "ElRate",
        "en": "Rate",
        "zh": "评分",
        "desc": "星级评价",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Rate divides rating scores into several levels and these levels can be distinguished by using different background colors. By default background colors are the same, but you can assign them an array with three element to reflect three levels using the colors attribute, and their two thresholds can be defined by low-threshold and high-threshold, or you can assign them with a object which key is the threshold between two levels and value is the corresponding color."
          },
          {
            "title": "尺寸",
            "desc": ""
          },
          {
            "title": "With allow-half",
            "desc": "Add attribute allow-half Half star allowed"
          },
          {
            "title": "With text",
            "desc": "Add attribute show-text to display text at the right of Rate. You can assign texts for different scores using texts. texts is an array whose length should be equal to the max score max."
          },
          {
            "title": "Clearable",
            "desc": "You can reset the value to 0 when you click at the same value again."
          },
          {
            "title": "More icons",
            "desc": "You can customize icons by passing icons an array with three elements or a object which key is the threshold between two levels and value is the corresponding icon. In this example, we also use void-icon to set the icon if it is unselected."
          },
          {
            "title": "只读",
            "desc": "Use attribute disabled to make the component read-only. Add show-score to display the rating score at the right side. Additionally, you can use attribute score-template to provide a score template. It must contain {value}, and {value} will be replaced with the rating score."
          }
        ]
      },
      {
        "key": "select",
        "exportName": "ElSelect",
        "en": "Select",
        "zh": "选择器",
        "desc": "单选下拉",
        "category": "form",
        "children": [
          "option",
          "option-group"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": "v-model is the value of el-option that is currently selected."
          },
          {
            "title": "Options attribute",
            "desc": "Shortcut from basic el-option usage. You can customize the alias of the options through the props attribute."
          },
          {
            "title": "Disabled option",
            "desc": "Set the value of disabled in el-option to true to disable this option."
          },
          {
            "title": "Disabled select",
            "desc": "Set disabled of el-select to make it disabled."
          },
          {
            "title": "Clearable",
            "desc": "Set clearable attribute for el-select and a clear icon will appear."
          },
          {
            "title": "尺寸",
            "desc": "Add size attribute to change the size of Select. In addition to the default size, there are two other options: large, small."
          },
          {
            "title": "Basic multiple select",
            "desc": "Set multiple attribute for el-select to enable multiple mode. In this case, the value of v-model will be an array of selected options. By default the selected options will be displayed as Tags. You can collapse them to a text by using collapse-tags attribute. You can check them when mouse hover collapse text by using collapse-tags-tooltip attribute."
          },
          {
            "title": "自定义模板",
            "desc": "Insert customized HTML templates into the slot of el-option."
          },
          {
            "title": "Header of the dropdown",
            "desc": "Use slot to customize the content."
          },
          {
            "title": "Footer of the dropdown",
            "desc": "Use slot to customize the content."
          },
          {
            "title": "分组",
            "desc": "Use el-option-group to group the options, and its label attribute stands for the name of the group."
          },
          {
            "title": "Option filtering",
            "desc": "Adding filterable to el-select enables filtering. By default, Select will find all the options whose label attribute contains the input value. If you prefer other filtering strategies, you can pass the filter-method. filter-method is a Function that gets called when the input value changes, and its parameter is the current input value."
          },
          {
            "title": "Remote Search",
            "desc": "Set the value of filterable and remote with true to enable remote search, and you should pass the remote-method. remote-method is a Function that gets called when the input value changes, and its parameter is the current input value. Note that if el-option is rendered with the v-for directive, you should add the key attribute for el-option. Its value needs to be unique, such as item.value in the following example."
          },
          {
            "title": "Create new items",
            "desc": "By using the allow-create attribute, users can create new items by typing in the input box. Note that for allow-create to work, filterable must be true. This example also demonstrates default-first-option. When this attribute is set to true, you can select the first option in the current option list by hitting enter without having to navigate with mouse or arrow keys."
          },
          {
            "title": "Use value-key attribute",
            "desc": "By using the value-key attribute, data with duplicate labels can be properly handled. The value of the label property is duplicated, but the option can be identified through the id."
          },
          {
            "title": "Custom Tag",
            "desc": "Insert customized tags into the slot of el-select. collapse-tags, collapse-tags-tooltip, max-collapse-tags will not work."
          },
          {
            "title": "Custom Loading",
            "desc": ""
          },
          {
            "title": "Empty Values",
            "desc": ""
          },
          {
            "title": "Custom Label",
            "desc": ""
          }
        ]
      },
      {
        "key": "select-v2",
        "exportName": "ElSelectV2",
        "en": "Virtualized Select",
        "zh": "虚拟化选择",
        "desc": "大数据量下拉",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Multi select",
            "desc": ""
          },
          {
            "title": "尺寸",
            "desc": "Add size attribute to change the size of Select-V2. In addition to the default size, there are two other options: large, small."
          },
          {
            "title": "Hide extra tags when the selected items are too many",
            "desc": ""
          },
          {
            "title": "Filterable multi-select",
            "desc": ""
          },
          {
            "title": "Disabled selector and select options",
            "desc": ""
          },
          {
            "title": "Option Grouping",
            "desc": ""
          },
          {
            "title": "Clearable selector",
            "desc": ""
          },
          {
            "title": "Customized option renderer",
            "desc": ""
          },
          {
            "title": "Header of the dropdown",
            "desc": "Use slot to customize the content."
          },
          {
            "title": "Footer of the dropdown",
            "desc": "Use slot to customize the content."
          },
          {
            "title": "Create Option",
            "desc": ""
          },
          {
            "title": "远程搜索",
            "desc": "Set the value of filterable and remote with true to enable remote search, and you should pass the remote-method. remote-method is a Function that gets called when the input value changes, and its parameter is the current input value."
          },
          {
            "title": "Use value-key attribute",
            "desc": ""
          },
          {
            "title": "Aliases for custom options",
            "desc": ""
          },
          {
            "title": "Custom Tag",
            "desc": "Insert customized tags into the slot of el-select. collapse-tags, collapse-tags-tooltip, max-collapse-tags will not work."
          },
          {
            "title": "Custom Loading",
            "desc": ""
          },
          {
            "title": "Empty Values",
            "desc": ""
          },
          {
            "title": "Custom Label",
            "desc": ""
          },
          {
            "title": "Custom Width",
            "desc": ""
          }
        ]
      },
      {
        "key": "slider",
        "exportName": "ElSlider",
        "en": "Slider",
        "zh": "滑块",
        "desc": "区间与步长取值",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Customize the initial value of the slider by setting the binding value."
          },
          {
            "title": "Discrete values",
            "desc": "Set step size with the step attribute. You can display breakpoints by setting the show-stops attribute."
          },
          {
            "title": "Slider with input box",
            "desc": "Set the show-input attribute to display an input box on the right."
          },
          {
            "title": "尺寸",
            "desc": ""
          },
          {
            "title": "Placement",
            "desc": ""
          },
          {
            "title": "范围选择",
            "desc": "Setting the range attribute activates range mode, where the binding value is an array made up of two boundary values."
          },
          {
            "title": "垂直模式",
            "desc": "Setting the vertical attribute to true enables vertical mode. In vertical mode, the height attribute is required."
          },
          {
            "title": "Show marks",
            "desc": "Setting this marks attribute can show mark on slider."
          },
          {
            "title": "Restrict value",
            "desc": "Set step=\"mark\" to restrict the slider value to marks."
          }
        ]
      },
      {
        "key": "switch",
        "exportName": "ElSwitch",
        "en": "Switch",
        "zh": "开关",
        "desc": "即时状态切换",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Bind v-model to a Boolean typed variable. The --el-switch-on-color and --el-switch-off-color CSS variables decides the background color in two states."
          },
          {
            "title": "尺寸",
            "desc": ""
          },
          {
            "title": "文字描述",
            "desc": "You can add active-text and inactive-text attribute to show texts."
          },
          {
            "title": "Display custom icons",
            "desc": "You can add active-icon and inactive-icon attribute to show icons. use inline-prompt attribute to control icon is displayed inside dot."
          },
          {
            "title": "Extended value types",
            "desc": "You can set active-value and inactive-value attributes. They both receive a Boolean, String or Number typed value."
          },
          {
            "title": "禁用",
            "desc": "Adding the disabled attribute disables Switch."
          },
          {
            "title": "Loading",
            "desc": "Setting the loading attribute to true indicates a loading state on the Switch."
          },
          {
            "title": "Prevent switching",
            "desc": "set the before-change property, If false is returned or a Promise is returned and then is rejected, will stop switching."
          },
          {
            "title": "Custom action icon",
            "desc": "You can add active-action-icon and inactive-action-icon attribute to show icons."
          },
          {
            "title": "Custom action slot",
            "desc": "You can use active-action and inactive-action slot to customize action."
          }
        ]
      },
      {
        "key": "time-picker",
        "exportName": "ElTimePicker",
        "en": "Time Picker",
        "zh": "时间选择",
        "desc": "时间点选择",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "Arbitrary time picker",
            "desc": "By default, you can scroll the mouse wheel to pick time, alternatively you can use the control arrows when the arrow-control attribute is set."
          },
          {
            "title": "Limit the time range",
            "desc": "Limit the time range by specifying disabledHours disabledMinutes and disabledSeconds."
          },
          {
            "title": "Arbitrary time range",
            "desc": "We can pick a time range by adding an is-range attribute. Also, arrow-control is supported in range mode."
          }
        ]
      },
      {
        "key": "time-select",
        "exportName": "ElTimeSelect",
        "en": "Time Select",
        "zh": "时间选择（固定）",
        "desc": "固定时间下拉",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "Fixed time picker",
            "desc": "Use el-time-select label, then assign start time, end time and time step with start, end and step."
          },
          {
            "title": "Time Formats",
            "desc": ""
          },
          {
            "title": "Fixed time range",
            "desc": ""
          }
        ]
      },
      {
        "key": "transfer",
        "exportName": "ElTransfer",
        "en": "Transfer",
        "zh": "穿梭框",
        "desc": "左右列表迁移",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Data is passed to Transfer via the data attribute. The data needs to be an object array, and each object should have these attributes: key being the identification of the data item, label being the displayed text, and disabled indicating if the data item is disabled. Items inside the target list are in sync with the variable binding to v-model, and the value of that variable is an array of target item keys. So, if you don't want the target list be initially empty, you can initialize the v-model with an array."
          },
          {
            "title": "可过滤",
            "desc": "Set the filterable attribute to true to enable filter mode. By default, if the data item label contains the search keyword, it will be included in the search result. Also, you can implement you own filter method with the filter-method attribute. It takes a method and passes search keyword and each data item to it whenever the keyword changes. For a certain data item, if the method returns true, it will be included in the result list."
          },
          {
            "title": "自定义",
            "desc": "Use titles, button-texts, render-content and format to respectively customize list titles, button texts, render function for data items, checking status texts in list header. Plus, you can also use scoped slot to customize data items. For list footer contents, two named slots are provided: left-footer and right-footer. Plus, if you want some items initially checked, you can use left-default-checked and right-default-checked. Finally, this example demonstrate the change event. Note that this demo can't run in JSFiddle because it doesn't support JSX syntax. In a real project, render-content will work if relevant dependencies are correctly configured."
          },
          {
            "title": "Custom empty content",
            "desc": "Use left-empty and right-empty slots to customize the empty content for each panel."
          },
          {
            "title": "Prop aliases",
            "desc": "The data items in this example do not have keys or labels, instead they have values and descs. So you need to set aliases for key and label."
          },
          {
            "title": "Virtual Scroll",
            "desc": "Set virtual-scroll to true to enable virtual scrolling. You can also customize the item height with item-size. Default item size is 30px."
          }
        ]
      },
      {
        "key": "tree-select",
        "exportName": "ElTreeSelect",
        "en": "TreeSelect",
        "zh": "树形选择",
        "desc": "层级数据选择",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Select any level",
            "desc": ""
          },
          {
            "title": "Multiple Selection",
            "desc": ""
          },
          {
            "title": "Disabled Selection",
            "desc": ""
          },
          {
            "title": "可过滤",
            "desc": ""
          },
          {
            "title": "自定义内容",
            "desc": ""
          },
          {
            "title": "LazyLoad",
            "desc": ""
          },
          {
            "title": "Use node-key attribute",
            "desc": ""
          }
        ]
      },
      {
        "key": "upload",
        "exportName": "ElUpload",
        "en": "Upload",
        "zh": "上传",
        "desc": "拖拽与点击上传",
        "category": "form",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Customize upload button type and text using slot. Set limit and on-exceed to limit the maximum number of uploads allowed and specify method when the limit is exceeded. Plus, you can abort removing a file in the before-remove hook."
          },
          {
            "title": "Cover Previous File",
            "desc": "Set limit and on-exceed to automatically replace the previous file when select a new file."
          },
          {
            "title": "User Avatar",
            "desc": ""
          },
          {
            "title": "Photo Wall",
            "desc": ""
          },
          {
            "title": "Custom Thumbnail",
            "desc": ""
          },
          {
            "title": "File List with Thumbnail",
            "desc": ""
          },
          {
            "title": "File List Control",
            "desc": ""
          },
          {
            "title": "Drag to Upload",
            "desc": ""
          },
          {
            "title": "Upload Directory",
            "desc": "After enabling it, only folders can be selected, and after selecting a folder, the files within the folder will be flattened."
          },
          {
            "title": "Manual Upload",
            "desc": ""
          }
        ]
      }
    ]
  },
  {
    "key": "data",
    "title": "数据展示",
    "en": "Data",
    "components": [
      {
        "key": "avatar",
        "exportName": "ElAvatar",
        "en": "Avatar",
        "zh": "头像",
        "desc": "用户与图标头像",
        "category": "data",
        "children": [
          "avatar-group"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "类型",
            "desc": ""
          },
          {
            "title": "加载失败",
            "desc": ""
          },
          {
            "title": "适应容器",
            "desc": ""
          },
          {
            "title": "头像组",
            "desc": "Use tag <el-avatar-group> to group your avatars."
          }
        ]
      },
      {
        "key": "badge",
        "exportName": "ElBadge",
        "en": "Badge",
        "zh": "徽章",
        "desc": "未读与状态点",
        "category": "data",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "The amount is defined with value which accepts Number or String."
          },
          {
            "title": "最大值",
            "desc": "The max value is defined by property max which is a Number. Note that it only works when value is also a Number."
          },
          {
            "title": "Customizations",
            "desc": "When value is a String, it can display customized text. Or use the content slot."
          },
          {
            "title": "小红点",
            "desc": "Use the attribute is-dot. It is a Boolean."
          },
          {
            "title": "Offset",
            "desc": "Set offset of the badge dot, the format is [left, top], which represents the offset of the status dot from the left and top of the default position."
          }
        ]
      },
      {
        "key": "calendar",
        "exportName": "ElCalendar",
        "en": "Calendar",
        "zh": "日历",
        "desc": "月视图与日程",
        "category": "data",
        "children": [],
        "usage": [
          {
            "title": "Basic",
            "desc": "Set value to specify the currently displayed month. If value is not specified, current month is displayed. value supports two-way binding."
          },
          {
            "title": "控制器类型",
            "desc": "You can set the type of the controller for Calendar header. When setting select, you can use formatter to customize label."
          },
          {
            "title": "自定义内容",
            "desc": "Customize what is displayed in the calendar cell by setting scoped-slot named date-cell. In scoped-slot you can get the date (the date of the current cell), data (including the type, isSelected, day attribute). For details, please refer to the API documentation below."
          },
          {
            "title": "范围",
            "desc": "Set the range attribute to specify the display range of the calendar. Start time must be Monday, end time must be Sunday, and the time span cannot exceed two months."
          },
          {
            "title": "自定义头部",
            "desc": ""
          }
        ]
      },
      {
        "key": "card",
        "exportName": "ElCard",
        "en": "Card",
        "zh": "卡片",
        "desc": "内容分组容器",
        "category": "data",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Card is made up of header, body and footer. header and footer are optional, and its content distribution depends on a named slot."
          },
          {
            "title": "简单卡片",
            "desc": ""
          },
          {
            "title": "带图片",
            "desc": "The body-style attribute defines CSS style of custom body."
          },
          {
            "title": "阴影",
            "desc": "The shadow attribute determines when the card shadows are displayed. It can be always, hover or never."
          }
        ]
      },
      {
        "key": "carousel",
        "exportName": "ElCarousel",
        "en": "Carousel",
        "zh": "走马灯",
        "desc": "轮播展示",
        "category": "data",
        "children": [
          "carousel-item"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Combine el-carousel with el-carousel-item, and you'll get a carousel. Content of each slide is completely customizable, and you just need to place it inside el-carousel-item tag. By default the carousel switches when mouse hovers over an indicator. Set trigger to click, and the carousel switches only when an indicator is clicked."
          },
          {
            "title": "动态模糊",
            "desc": "Enabling motion blur enhances the dynamism and smoothness of the carousel. By default, the motion-blur parameter is set to false, activating this feature and providing a visually engaging experience."
          },
          {
            "title": "指示器",
            "desc": "The indicator-position attribute determines where the indicators are located. By default they are inside the carousel, and setting indicator-position to outside moves them outside; setting indicator-position to none hides the indicators."
          },
          {
            "title": "Arrows",
            "desc": "The arrow attribute determines when arrows are displayed. By default they appear when mouse hovers over the carousel. Setting arrow to always or never shows/hides the arrows permanently."
          },
          {
            "title": "Auto height",
            "desc": ""
          },
          {
            "title": "Card mode",
            "desc": "Setting type to card activates the card mode. Apart from the appearance, the biggest difference between card mode and common mode is that clicking the slides at both sides directly switches the carousel in card mode."
          },
          {
            "title": "垂直方向",
            "desc": ""
          }
        ]
      },
      {
        "key": "collapse",
        "exportName": "ElCollapse",
        "en": "Collapse",
        "zh": "折叠面板",
        "desc": "分组收纳内容",
        "category": "data",
        "children": [
          "collapse-item"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "手风琴",
            "desc": "Activate accordion mode using the accordion attribute."
          },
          {
            "title": "Custom title",
            "desc": ""
          },
          {
            "title": "自定义图标",
            "desc": ""
          },
          {
            "title": "Custom icon position",
            "desc": ""
          },
          {
            "title": "Prevent collapsing",
            "desc": ""
          }
        ]
      },
      {
        "key": "descriptions",
        "exportName": "ElDescriptions",
        "en": "Descriptions",
        "zh": "描述列表",
        "desc": "详情字段展示",
        "category": "data",
        "children": [
          "descriptions-item"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "尺寸",
            "desc": ""
          },
          {
            "title": "Vertical List",
            "desc": ""
          },
          {
            "title": "Rowspan",
            "desc": ""
          },
          {
            "title": "Customized Style",
            "desc": ""
          }
        ]
      },
      {
        "key": "empty",
        "exportName": "ElEmpty",
        "en": "Empty",
        "zh": "空状态",
        "desc": "无数据占位",
        "category": "data",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Custom image",
            "desc": ""
          },
          {
            "title": "Image size",
            "desc": ""
          },
          {
            "title": "Bottom content",
            "desc": ""
          }
        ]
      },
      {
        "key": "image",
        "exportName": "ElImage",
        "en": "Image",
        "zh": "图片",
        "desc": "预览与加载失败",
        "category": "data",
        "children": [
          "image-viewer"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Indicate how the image should be resized to fit its container by fit, same as native [object-fit](https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit)."
          },
          {
            "title": "Placeholder",
            "desc": "Custom placeholder content when image hasn't loaded yet by slot = placeholder"
          },
          {
            "title": "Viewer Placeholder",
            "desc": "Custom placeholder content when the preview image hasn't loaded yet by slot = viewer-placeholder."
          },
          {
            "title": "Load Failed",
            "desc": "Custom failed content when error occurs to image load by slot = error and slot = viewer-error."
          },
          {
            "title": "Lazy Load",
            "desc": "Use lazy load by lazy = true. Image will load until scroll into view when set. You can indicate scroll container that adds scroll listener to by scroll-container. If undefined, will be the nearest parent container whose overflow property is auto or scroll."
          },
          {
            "title": "Image Preview",
            "desc": "allow big image preview by setting previewSrcList prop. You can initialize the position of the first picture previewed by initial-index. The default initial position is 0."
          },
          {
            "title": "Manually Open Preview",
            "desc": ""
          },
          {
            "title": "Custom Toolbar",
            "desc": "Custom toolbar content by toolbar slot, starting from version ^(2.9.7), the slot has a new setActiveItem function, which can be switched according to the index."
          },
          {
            "title": "Custom progress",
            "desc": "By setting the show-progress prop to control whether to display progress when previewing an image. After version ^(2.9.8), the progress content will be displayed as long as the progress slot is used."
          }
        ]
      },
      {
        "key": "infinite-scroll",
        "exportName": "",
        "en": "Infinite Scroll",
        "zh": "无限滚动",
        "desc": "滚动加载更多",
        "category": "data",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Disable Loading",
            "desc": ""
          }
        ]
      },
      {
        "key": "pagination",
        "exportName": "ElPagination",
        "en": "Pagination",
        "zh": "分页",
        "desc": "页码与每页条数",
        "category": "data",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Set layout with different pagination elements you wish to display separated with a comma. Pagination elements are: prev (a button navigating to the previous page), next (a button navigating to the next page), pager (page list), jumper (a jump-to input), total (total item count), sizes (a select to determine page size) and ->(every element after this symbol will be pulled to the right)."
          },
          {
            "title": "Number of pagers",
            "desc": "By default, Pagination collapses extra pager buttons when it has more than 7 pages. This can be configured with the pager-count attribute."
          },
          {
            "title": "Buttons with background color",
            "desc": "Set the background attribute and the buttons will have a background color."
          },
          {
            "title": "Small Pagination",
            "desc": "set size to change the size. Here is a demonstration of small"
          },
          {
            "title": "Hide pagination when there is only one page",
            "desc": ""
          },
          {
            "title": "More elements",
            "desc": "This example is a complete use case. It uses size-change and current-change event to handle page size changes and current page changes. page-sizes accepts an array of integers, each of which represents a different page size in the sizes select options, e.g. [100, 200, 300, 400] indicates that the select will have four options: 100, 200, 300 or 400 items per page."
          }
        ]
      },
      {
        "key": "progress",
        "exportName": "ElProgress",
        "en": "Progress",
        "zh": "进度条",
        "desc": "线性与环形进度",
        "category": "data",
        "children": [],
        "usage": [
          {
            "title": "Linear progress bar",
            "desc": "Use percentage attribute to set the percentage. It's **required** and must be between 0-100. You can custom text format by setting format."
          },
          {
            "title": "Internal percentage",
            "desc": "stroke-width attribute decides the width of progress bar, and use text-inside attribute to put description inside the progress bar."
          },
          {
            "title": "Custom color",
            "desc": ""
          },
          {
            "title": "Circular progress bar",
            "desc": "You can specify type attribute to circle to use circular progress bar, and use width attribute to change the size of circle."
          },
          {
            "title": "Dashboard progress bar",
            "desc": ""
          },
          {
            "title": "Customized content",
            "desc": "Use default slot to add customized content."
          },
          {
            "title": "Indeterminate progress",
            "desc": "Use indeterminate attribute to set indeterminate progress, with duration to control the animation duration."
          },
          {
            "title": "Striped progress",
            "desc": "Use striped attribute to set striped progress. You can use striped-flow to get the stripes to flow, with duration to control the animation duration."
          }
        ]
      },
      {
        "key": "result",
        "exportName": "ElResult",
        "en": "Result",
        "zh": "结果页",
        "desc": "操作结果反馈",
        "category": "data",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "primary has been added in ^(2.9.11)."
          },
          {
            "title": "Customized content",
            "desc": ""
          }
        ]
      },
      {
        "key": "skeleton",
        "exportName": "ElSkeleton",
        "en": "Skeleton",
        "zh": "骨架屏",
        "desc": "加载占位",
        "category": "data",
        "children": [
          "skeleton-item"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Configurable Rows",
            "desc": ""
          },
          {
            "title": "Animation",
            "desc": ""
          },
          {
            "title": "Customized Template",
            "desc": ""
          },
          {
            "title": "加载状态",
            "desc": ""
          },
          {
            "title": "Rendering a list of data",
            "desc": ""
          },
          {
            "title": "Avoiding rendering bouncing.",
            "desc": ""
          },
          {
            "title": "Initial rendering loading",
            "desc": ""
          },
          {
            "title": "Toggle show/hide without rending bouncing",
            "desc": ""
          }
        ]
      },
      {
        "key": "table",
        "exportName": "ElTable",
        "en": "Table",
        "zh": "表格",
        "desc": "数据表格与分页",
        "category": "data",
        "children": [
          "table-column"
        ],
        "usage": [
          {
            "title": "Basic table",
            "desc": "After setting attribute data of el-table with an object array, you can use prop (corresponding to a key of the object in data array) in el-table-column to insert data to table columns, and set the attribute label to define the column name. You can also use the attribute width to define the width of columns."
          },
          {
            "title": "Striped Table",
            "desc": "Attribute stripe accepts a Boolean. If true, table will be striped."
          },
          {
            "title": "Table with border",
            "desc": "By default, Table has no vertical border. If you need it, you can set attribute border to true."
          },
          {
            "title": "Table with status",
            "desc": "Use row-class-name in el-table to add custom classes to a certain row. Then you can style it with custom classes."
          },
          {
            "title": "Table with show overflow tooltip",
            "desc": "Attribute show-overflow-tooltip, which accepts a Boolean value. When set true, the extra content will show in tooltip when hover on the cell."
          },
          {
            "title": "Table with fixed header",
            "desc": "By setting the attribute height of el-table, you can fix the table header without any other codes."
          },
          {
            "title": "Table with fixed column",
            "desc": "Attribute fixed is used in el-table-column, it accepts a Boolean. If true, the column will be fixed at left. It also accepts two string literals: 'left' and 'right', both indicating that the column will be fixed at corresponding direction."
          },
          {
            "title": "Table with fixed columns and header",
            "desc": "Fix columns and header at the same time by combining the above two examples."
          },
          {
            "title": "Fluid-height Table with fixed header (and columns)",
            "desc": "By setting the attribute max-height of el-table, you can fix the table header. The table body scrolls only if the height of the rows exceeds the max height value."
          },
          {
            "title": "Grouping table head",
            "desc": "Only need to place el-table-column inside a el-table-column, you can achieve group header."
          },
          {
            "title": "Table with fixed group header",
            "desc": "The attribute fixed of the group header is determined by the outermost el-table-column"
          },
          {
            "title": "Single select",
            "desc": "Table supports single row selection. You can activate it by adding the highlight-current-row attribute. An event called current-change will be triggered when row selection changes, and its parameters are the rows after and before this change: currentRow and oldCurrentRow. If you need to display row index, you can add a new el-table-column with its type attribute assigned to index, and you will see the index starting from 1."
          },
          {
            "title": "Multiple select",
            "desc": "Activating multiple selection is easy: simply add an el-table-column with its type set to selection."
          },
          {
            "title": "排序",
            "desc": "Set attribute sortable in a certain column to sort the data based on this column. It accepts Boolean with a default value false. Set table attribute default-sort to determine default sort column and order. To apply your own sorting rules, use sort-method or sort-by. If you need remote sorting from backend, set sortable to custom, and listen to the sort-change event on Table. In the event handler, you have access to the sorting column and sorting order so that you can fetch sorted table data from API. In this example we use another attribute named formatter to format the value of certain columns. It accepts a function which has two parameters: row and column. You can handle it according to your own needs."
          },
          {
            "title": "筛选",
            "desc": "Set attribute filters and filter-method in el-table-column makes this column filterable. filters is an array, and filter-method is a function deciding which rows are displayed. It has three parameters: value, row and column."
          },
          {
            "title": "Custom column template",
            "desc": "You have access to the following data: row, column, $index and store (state management of Table) by [slot](https://v3.vuejs.org/guide/component-slots.html)."
          },
          {
            "title": "Table with custom header",
            "desc": "You can customize how the header looks by header [slots](https://v3.vuejs.org/guide/component-slots.html)."
          },
          {
            "title": "展开行",
            "desc": "Activate expandable row by adding type=\"expand\" and slot. The template for el-table-column will be rendered as the contents of the expanded row, and you can access the same attributes as when you are using slot in custom column templates."
          },
          {
            "title": "Tree data and lazy mode",
            "desc": "You can display tree structure data. When row contains the children field, it is treated as nested data. For rendering nested data, the prop row-key is required. Also, child row data can be loaded asynchronously. Set lazy property of Table to true and the function load. Specify hasChildren attribute in row to determine which row contains children. Both children and hasChildren can be configured via tree-props."
          },
          {
            "title": "Selectable tree",
            "desc": "When treeProps.checkStrictly is true, the selection state of parent and child nodes is no longer associated, that is, when the parent node is selected, its child nodes will not be selected; when treeProps.checkStrictly is false, the selection state of parent and child nodes will be associated with the selection state of child nodes, that is, when the parent node is selected, all its child nodes will be selected."
          },
          {
            "title": "合计行",
            "desc": "You can add the summary row by setting show-summary to true. By default, for the summary row, the first column does not sum anything up but always displays 'Sum' (you can configure the displayed text using sum-text), while other columns sum every number in that column up and display them. You can of course define your own sum behaviour. To do so, pass a method to summary-method, which returns an array, and each element of the returned array will be displayed in the columns of the summary row, It can be a VNode or string. The second table of this example is a detailed demo."
          },
          {
            "title": "Rowspan and colspan",
            "desc": "Use the span-method attribute to configure rowspan and colspan. It accepts a method, and passes an object to that method including current row row, current column column, current row index rowIndex and current column index columnIndex. The method should return an array of two numbers, the first number being rowspan and second colspan. It can also return an object with rowspan and colspan props."
          },
          {
            "title": "Custom index",
            "desc": "To customize row indices, use index attribute on el-table-column with type=index. If it is assigned to a number, all indices will have an offset of that number. It also accepts a method with each index (starting from 0) as parameter, and the returned value will be displayed as index."
          },
          {
            "title": "Table Layout",
            "desc": ""
          },
          {
            "title": "Tooltip formatter",
            "desc": ""
          }
        ]
      },
      {
        "key": "table-v2",
        "exportName": "ElTableV2",
        "en": "Virtualized Table",
        "zh": "虚拟化表格",
        "desc": "大数据量表格",
        "category": "data",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Auto resizer",
            "desc": ""
          },
          {
            "title": "Customize Cell Renderer{#customize-cell-renderer}",
            "desc": ""
          },
          {
            "title": "Table with selections",
            "desc": ""
          },
          {
            "title": "Inline editing",
            "desc": ""
          },
          {
            "title": "Table with status",
            "desc": ""
          },
          {
            "title": "Table with sticky rows",
            "desc": ""
          },
          {
            "title": "Table with fixed columns",
            "desc": ""
          },
          {
            "title": "Grouping header",
            "desc": ""
          },
          {
            "title": "筛选",
            "desc": ""
          },
          {
            "title": "Sortable",
            "desc": ""
          },
          {
            "title": "Controlled Sort",
            "desc": ""
          },
          {
            "title": "Cross hovering",
            "desc": ""
          },
          {
            "title": "Colspan",
            "desc": ""
          },
          {
            "title": "Rowspan",
            "desc": ""
          },
          {
            "title": "Rowspan and Colspan together",
            "desc": ""
          },
          {
            "title": "树形数据",
            "desc": ""
          },
          {
            "title": "Dynamic height rows",
            "desc": ""
          },
          {
            "title": "Detail view",
            "desc": ""
          },
          {
            "title": "Customized Footer",
            "desc": ""
          },
          {
            "title": "Customized Empty Renderer",
            "desc": ""
          },
          {
            "title": "Overlay",
            "desc": ""
          },
          {
            "title": "Manual scrolling",
            "desc": ""
          }
        ]
      },
      {
        "key": "tag",
        "exportName": "ElTag",
        "en": "Tag",
        "zh": "标签",
        "desc": "状态与分类标识",
        "category": "data",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Use the type attribute to define Tag's type. In addition, the color attribute can be used to set the background color of the Tag."
          },
          {
            "title": "Removable Tag",
            "desc": "closable attribute can be used to define a removable tag. It accepts a Boolean. By default the removal of Tag has a fading animation. If you don't want to use it, you can set the disable-transitions attribute, which accepts a Boolean, to true. close event triggers when Tag is removed."
          },
          {
            "title": "Edit Dynamically",
            "desc": ""
          },
          {
            "title": "尺寸",
            "desc": "Use attribute size to set additional sizes with large, default or small."
          },
          {
            "title": "主题",
            "desc": "Using effect to change, default is light"
          },
          {
            "title": "Rounded",
            "desc": ""
          },
          {
            "title": "Checkable Tag",
            "desc": "basic check-tag usage, the API is rather simple."
          }
        ]
      },
      {
        "key": "timeline",
        "exportName": "ElTimeline",
        "en": "Timeline",
        "zh": "时间线",
        "desc": "过程记录",
        "category": "data",
        "children": [
          "timeline-item"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Mode",
            "desc": ""
          },
          {
            "title": "自定义节点",
            "desc": ""
          },
          {
            "title": "Custom timestamp",
            "desc": ""
          },
          {
            "title": "Vertically centered",
            "desc": ""
          },
          {
            "title": "Reverse",
            "desc": ""
          }
        ]
      },
      {
        "key": "tour",
        "exportName": "ElTour",
        "en": "Tour",
        "zh": "漫游式引导",
        "desc": "新功能引导",
        "category": "data",
        "children": [
          "tour-step"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Non modal",
            "desc": ""
          },
          {
            "title": "Placement",
            "desc": ""
          },
          {
            "title": "Custom mask style",
            "desc": ""
          },
          {
            "title": "Custom indicator",
            "desc": ""
          },
          {
            "title": "Target",
            "desc": ""
          }
        ]
      },
      {
        "key": "tree",
        "exportName": "ElTree",
        "en": "Tree",
        "zh": "树形控件",
        "desc": "层级数据展示",
        "category": "data",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Selectable",
            "desc": "This example also shows how to load node data asynchronously."
          },
          {
            "title": "Custom leaf node in lazy mode",
            "desc": "A node's data is not fetched until it is clicked, so the Tree cannot predict whether a node is a leaf node. That's why a drop-down button is added to each node, and if it is a leaf node, the drop-down button will disappear when clicked. That being said, you can also tell the Tree in advance whether the node is a leaf node, avoiding the render of the drop-down button before a leaf node."
          },
          {
            "title": "Lazy loading multiple times",
            "desc": "When lazily loading node data remotely, lazy loading may sometimes fail. In this case, you can call reject to keep the node status as is and allow remote loading to continue."
          },
          {
            "title": "Disabled checkbox",
            "desc": "In the example, 'disabled' property is declared in defaultProps, and some nodes are set as 'disabled:true'. The corresponding checkboxes are disabled and can't be clicked."
          },
          {
            "title": "Default expanded and default checked",
            "desc": "Use default-expanded-keys and default-checked-keys to set initially expanded and initially checked nodes respectively. Note that for them to work, node-key is required. Its value is the name of a key in the data object, and the value of that key should be unique across the whole tree."
          },
          {
            "title": "Checking tree nodes",
            "desc": "This example shows how to get and set checked nodes. They both can be done in two approaches: node and key. If you are taking the key approach, node-key is required."
          },
          {
            "title": "自定义节点内容",
            "desc": "There are two ways to customize template for tree nodes: render-content and scoped slot. Use render-content to assign a render function that returns the content of tree nodes. See Vue's documentation for a detailed introduction of render functions. If you prefer scoped slot, you'll have access to node and data in the scope, standing for the TreeNode object and node data of the current node respectively. Note that the render-content demo can't run in JSFiddle because it doesn't support JSX syntax. In a real project, render-content will work if relevant dependencies are correctly configured."
          },
          {
            "title": "Custom node class",
            "desc": ". Use props.class to build class name of nodes."
          },
          {
            "title": "Tree node filtering",
            "desc": "Invoke the filter method of the Tree instance to filter tree nodes. Its parameter is the filtering keyword. Note that for it to work, filter-node-method is required, and its value is the filtering method."
          },
          {
            "title": "手风琴",
            "desc": ""
          },
          {
            "title": "Draggable",
            "desc": ""
          }
        ]
      },
      {
        "key": "tree-v2",
        "exportName": "ElTreeV2",
        "en": "Virtualized Tree",
        "zh": "虚拟化树",
        "desc": "大数据量树",
        "category": "data",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Selectable",
            "desc": ""
          },
          {
            "title": "Disabled checkbox",
            "desc": "In the example, disabled property is declared in defaultProps, and some nodes are set as disabled: true. The corresponding checkboxes are disabled and can't be clicked."
          },
          {
            "title": "Default expanded and default checked",
            "desc": "Use default-expanded-keys and default-checked-keys to set initially expanded and initially checked nodes respectively."
          },
          {
            "title": "自定义节点内容",
            "desc": ""
          },
          {
            "title": "Custom node class",
            "desc": ""
          },
          {
            "title": "Custom node icon",
            "desc": ""
          },
          {
            "title": "Tree node filtering",
            "desc": "Invoke the filter method of the Tree instance to filter tree nodes. Its parameter is the filtering keyword. Note that for it to work, filter-method is required, and its value is the filtering method."
          }
        ]
      },
      {
        "key": "statistic",
        "exportName": "ElStatistic",
        "en": "Statistic",
        "zh": "统计",
        "desc": "指标数值",
        "category": "data",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "To highlight a number or a group of numbers, such as statistical value, amount, and ranking, you can add elements such as icon and unit before and after the number and title. And use [vueuse](https://vueuse.org/core/useTransition/) to add animated transitions to value."
          },
          {
            "title": "倒计时",
            "desc": "Countdown component, support to add other components control countdown."
          },
          {
            "title": "Card usage",
            "desc": "Card usage display, can be freely combined"
          }
        ]
      },
      {
        "key": "segmented",
        "exportName": "ElSegmented",
        "en": "Segmented",
        "zh": "分段控制",
        "desc": "视图切换",
        "category": "data",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Direction Usage",
            "desc": ""
          },
          {
            "title": "禁用",
            "desc": ""
          },
          {
            "title": "Aliases for custom options",
            "desc": ""
          },
          {
            "title": "块级",
            "desc": ""
          },
          {
            "title": "自定义内容",
            "desc": ""
          },
          {
            "title": "Custom Style",
            "desc": ""
          }
        ]
      }
    ]
  },
  {
    "key": "navigation",
    "title": "导航",
    "en": "Navigation",
    "components": [
      {
        "key": "affix",
        "exportName": "ElAffix",
        "en": "Affix",
        "zh": "固钉",
        "desc": "滚动时固定元素",
        "category": "navigation",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "You can set offset attribute to change the offset top，the default value is 0."
          },
          {
            "title": "目标容器",
            "desc": "Please notice that the container avoid having scrollbar."
          },
          {
            "title": "固定位置",
            "desc": "You can set position attribute to change the fixed position, the default value is top."
          }
        ]
      },
      {
        "key": "anchor",
        "exportName": "ElAnchor",
        "en": "Anchor",
        "zh": "锚点",
        "desc": "页内跳转定位",
        "category": "navigation",
        "children": [
          "anchor-link"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "水平模式",
            "desc": ""
          },
          {
            "title": "滚动容器",
            "desc": ""
          },
          {
            "title": "锚点变化",
            "desc": ""
          },
          {
            "title": "下划线类型",
            "desc": ""
          },
          {
            "title": "固定模式",
            "desc": ""
          }
        ]
      },
      {
        "key": "backtop",
        "exportName": "ElBacktop",
        "en": "Backtop",
        "zh": "回到顶部",
        "desc": "长页面返回顶部",
        "category": "navigation",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Customizations",
            "desc": ""
          }
        ]
      },
      {
        "key": "breadcrumb",
        "exportName": "ElBreadcrumb",
        "en": "Breadcrumb",
        "zh": "面包屑",
        "desc": "层级定位",
        "category": "navigation",
        "children": [
          "breadcrumb-item"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": "In el-breadcrumb, each el-breadcrumb-item is a tag that stands for every level starting from homepage. This component has a String attribute separator, and it determines the separator. Its default value is '/'."
          },
          {
            "title": "图标分隔符",
            "desc": "Set separator-icon to use svg icon as the separator，it will cover separator"
          }
        ]
      },
      {
        "key": "dropdown",
        "exportName": "ElDropdown",
        "en": "Dropdown",
        "zh": "下拉菜单",
        "desc": "更多操作",
        "category": "navigation",
        "children": [
          "dropdown-item",
          "dropdown-menu"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": "The triggering element is rendered by the default slot, and the dropdown part is rendered by the slot named dropdown. By default, dropdown list shows when you hover on the triggering element without having to click it."
          },
          {
            "title": "Placement",
            "desc": "Set placement property to make dropdown appear in different locations."
          },
          {
            "title": "Triggering element",
            "desc": "Use split-button to split the triggering element into a button group with the left button being a normal button and right one the actual triggering target. If you wanna insert a separator line between item three and item four, just add the divided attribute to item four."
          },
          {
            "title": "How to trigger",
            "desc": "Use the attribute trigger. By default, it is hover."
          },
          {
            "title": "Menu hiding behavior",
            "desc": "By default menu will close when you click on menu items, and it can be turned off by setting hide-on-click to false."
          },
          {
            "title": "Command event",
            "desc": ""
          },
          {
            "title": "Dropdown methods",
            "desc": ""
          },
          {
            "title": "尺寸",
            "desc": "Use attribute size to set additional sizes with large, default or small."
          },
          {
            "title": "Virtual triggering",
            "desc": ""
          }
        ]
      },
      {
        "key": "menu",
        "exportName": "ElMenu",
        "en": "Menu",
        "zh": "菜单",
        "desc": "侧栏与顶栏导航",
        "category": "navigation",
        "children": [
          "menu-item",
          "menu-item-group",
          "sub-menu"
        ],
        "usage": [
          {
            "title": "Top bar",
            "desc": "By default Menu is vertical, but you can change it to horizontal by setting the mode prop to 'horizontal'. In addition, you can use the sub-menu component to create a second level menu. Menu provides background-color, text-color and active-text-color to customize the colors."
          },
          {
            "title": "Left And Right",
            "desc": "You can make the menu items to the left or right."
          },
          {
            "title": "Side bar",
            "desc": "You can use the el-menu-item-group component to create a menu group, and the name of the group is determined by the title prop or a named slot."
          },
          {
            "title": "折叠",
            "desc": ""
          },
          {
            "title": "Popper Offset",
            "desc": ""
          }
        ]
      },
      {
        "key": "page-header",
        "exportName": "ElPageHeader",
        "en": "Page Header",
        "zh": "页头",
        "desc": "页面标题与操作区",
        "category": "navigation",
        "children": [],
        "usage": [
          {
            "title": "Complete example",
            "desc": ""
          },
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "自定义图标",
            "desc": ""
          },
          {
            "title": "No icon",
            "desc": ""
          },
          {
            "title": "Breadcrumbs",
            "desc": ""
          },
          {
            "title": "Additional operation section",
            "desc": ""
          },
          {
            "title": "Main content",
            "desc": ""
          }
        ]
      },
      {
        "key": "steps",
        "exportName": "ElSteps",
        "en": "Steps",
        "zh": "步骤条",
        "desc": "流程进度",
        "category": "navigation",
        "children": [
          "step"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Set active attribute with Number type, which indicates the index of steps and starts from 0. You can set space attribute when the width of the step needs to be fixed which accepts Number type. The unit of the space attribute is px. If not set, it is responsive. Setting the finish-status attribute can change the state of the steps that have been completed."
          },
          {
            "title": "Step bar that contains status",
            "desc": "Use title attribute to set the name of the step, or override the attribute by using a named slot. We have listed all the slot names for you at the end of this page."
          },
          {
            "title": "Center",
            "desc": ""
          },
          {
            "title": "Step bar with description",
            "desc": ""
          },
          {
            "title": "Step bar with icon",
            "desc": "The icon is set by the icon property. The types of icons can be found in the document for the Icon component. In addition, you can customize the icon through a named slot."
          },
          {
            "title": "Vertical step bar",
            "desc": "You only need to set the direction attribute to vertical in the el-steps element."
          },
          {
            "title": "Simple step bar",
            "desc": ""
          }
        ]
      },
      {
        "key": "tabs",
        "exportName": "ElTabs",
        "en": "Tabs",
        "zh": "标签页",
        "desc": "内容分区切换",
        "category": "navigation",
        "children": [
          "tab-pane"
        ],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Tabs provide a selective card functionality. By default the first tab is selected as active, and you can activate any tab by setting the value attribute."
          },
          {
            "title": "Card Style",
            "desc": "Set type to card can get a card-styled tab."
          },
          {
            "title": "Border card",
            "desc": "Set type to border-card."
          },
          {
            "title": "Tab position",
            "desc": "You can choose from four directions: tabPosition=\"left|right|top|bottom\""
          },
          {
            "title": "Custom Tab",
            "desc": ""
          },
          {
            "title": "Add & close tab",
            "desc": ""
          },
          {
            "title": "Customized add button icon",
            "desc": ""
          },
          {
            "title": "Customized trigger button of new tab",
            "desc": ""
          },
          {
            "title": "Default value",
            "desc": ""
          }
        ]
      }
    ]
  },
  {
    "key": "feedback",
    "title": "反馈组件",
    "en": "Feedback",
    "components": [
      {
        "key": "alert",
        "exportName": "ElAlert",
        "en": "Alert",
        "zh": "提示",
        "desc": "页面级提示",
        "category": "feedback",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Alert provides 5 types of themes defined by type, whose default value is info. primary has been added in ^(2.9.11)."
          },
          {
            "title": "主题",
            "desc": "Set effect to change theme, default is light."
          },
          {
            "title": "自定义关闭按钮",
            "desc": "Alert allows you to configure if it's closable. The close button text and closing callbacks are also customizable. closable attribute decides if the component can be closed or not. It accepts boolean, and the default is true. You can set close-text attribute to replace the default cross symbol as the close button. Be careful that close-text must be a string. close event fires when the component is closed."
          },
          {
            "title": "带图标",
            "desc": "Setting the show-icon attribute displays an icon that corresponds with the current Alert type. Or use the icon slot to customize icon."
          },
          {
            "title": "居中文本",
            "desc": ""
          },
          {
            "title": "带描述",
            "desc": "Besides the required title attribute, you can add a description attribute to help you describe the alert with more details. Description can only store text string, and it will word wrap automatically."
          },
          {
            "title": "With Icon and Description",
            "desc": "At last, this is an example with both icon and description."
          }
        ]
      },
      {
        "key": "dialog",
        "exportName": "ElDialog",
        "en": "Dialog",
        "zh": "对话框",
        "desc": "表单与详情弹窗",
        "category": "feedback",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Set model-value / v-model attribute with a Boolean, and Dialog shows when it is true. The Dialog has two parts: body and footer, and the latter requires a slot named footer. The optional title attribute (empty by default) is for defining a title. Finally, this example demonstrates how before-close is used."
          },
          {
            "title": "Customized Content",
            "desc": ""
          },
          {
            "title": "Customized Header",
            "desc": ""
          },
          {
            "title": "Nested Dialog",
            "desc": "Normally we do not recommend using nested Dialog. If you need multiple Dialogs rendered on the page, you can simply flat them so that they're siblings to each other. If you must nest a Dialog inside another Dialog, set append-to-body of the nested Dialog to true, and it will append to body instead of its parent node, so both Dialogs can be correctly rendered."
          },
          {
            "title": "Centered content",
            "desc": "Setting center to true will center dialog's header and footer horizontally. center only affects Dialog's header and footer. The body of Dialog can be anything, so sometimes it may not look good when centered. You need to write some CSS if you wish to center the body as well."
          },
          {
            "title": "Align Center dialog",
            "desc": "Setting align-center to true will center the dialog both horizontally and vertically. The prop top will not work at the same time because the dialog is vertically centered in a flexbox."
          },
          {
            "title": "Destroy on Close",
            "desc": "Note that by enabling this feature, the content will not be rendered before transition.beforeEnter dispatched, there will only be overlay header(if any) footer(if any)."
          },
          {
            "title": "Draggable Dialog",
            "desc": "Set draggable to true to drag. Set overflow ^(2.5.4) to true can drag overflow the viewport."
          },
          {
            "title": "Fullscreen",
            "desc": ""
          },
          {
            "title": "Modal",
            "desc": ""
          },
          {
            "title": "Custom Animation",
            "desc": "Examples include scale, slide, fade, bounce animations and object-based configurations with custom event handlers."
          },
          {
            "title": "Events",
            "desc": ""
          }
        ]
      },
      {
        "key": "drawer",
        "exportName": "ElDrawer",
        "en": "Drawer",
        "zh": "抽屉",
        "desc": "侧边详情面板",
        "category": "feedback",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "You must set model-value for Drawer like Dialog does to control the visibility of Drawer itself, it's boolean type. Drawer has three parts: title & body & footer, the title is a named slot, you can also set the title through attribute named title, default to an empty string, the body part is the main area of Drawer, which contains user defined content. When opening, Drawer expand itself from the **right corner to left** which size is **30%** of the browser window by default. You can change that default behavior by setting direction and size attribute. This show case also demonstrated how to use the before-close API, check the Attribute section for more detail"
          },
          {
            "title": "No Title",
            "desc": "Set the withHeader attribute to **false**, you can remove the title from drawer, thus your drawer can have more space on screen. If you want to be accessible, make sure to set the title attribute."
          },
          {
            "title": "Customized Content",
            "desc": ""
          },
          {
            "title": "Customized Header",
            "desc": ""
          },
          {
            "title": "Resizable Drawer",
            "desc": "Use a boolean to enable or disable resizing. The object form ^(2.14.8) allows more fine-grained control."
          },
          {
            "title": "Nested Drawer",
            "desc": "If you need multiple Drawer in different layer, you must set the append-to-body attribute to **true**"
          },
          {
            "title": "Modal",
            "desc": ""
          }
        ]
      },
      {
        "key": "loading",
        "exportName": "",
        "en": "Loading",
        "zh": "加载",
        "desc": "局部与全屏加载",
        "category": "feedback",
        "children": [],
        "usage": [
          {
            "title": "Loading inside a container",
            "desc": "Element Plus provides two ways to invoke Loading: directive and service. For the custom directive v-loading, you just need to bind a boolean value to it. By default, the loading mask will append to the element where the directive is used. Adding the body modifier makes the mask append to the body element."
          },
          {
            "title": "Customization",
            "desc": "Add attribute element-loading-text to the element on which v-loading is bound, and its value will be displayed under the spinner. Similarly, the element-loading-spinner / element-loading-svg and element-loading-background attributes are used to set the svg icon, background color value, and loading icon, respectively."
          },
          {
            "title": "Full screen loading",
            "desc": "When used as a directive, a full screen Loading requires the fullscreen modifier, and it will be appended to body. In this case, if you wish to disable scrolling on body, you can add another modifier lock. When used as a service, Loading will be full screen by default."
          }
        ]
      },
      {
        "key": "message",
        "exportName": "",
        "en": "Message",
        "zh": "消息提示",
        "desc": "轻量操作反馈",
        "category": "feedback",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "The setup of Message is very similar to notification, so parts of the options won't be explained in detail here. You can check the options table below combined with notification doc to understand it. Element Plus has registered a $message method for invoking. Message can take a string or a VNode as parameter, and it will be shown as the main body."
          },
          {
            "title": "类型",
            "desc": "When you need more customizations, Message component can also take an object as parameter. For example, setting value of type can define different types, and its default is info. In such cases the main body is passed in as the value of message. Also, we have registered methods for different types, so you can directly call it without passing a type like open4. primary has been added in ^(2.9.11)."
          },
          {
            "title": "Plain",
            "desc": ""
          },
          {
            "title": "Closable",
            "desc": "A default Message cannot be closed manually. If you need a closable message, you can set showClose field. Besides, same as notification, message has a controllable duration. Default duration is 3000 ms, and it won't disappear when set to 0."
          },
          {
            "title": "Use HTML string",
            "desc": "Set dangerouslyUseHTMLString to true and message will be treated as an HTML string."
          },
          {
            "title": "分组",
            "desc": "Set grouping to true and the same content of message will be merged."
          },
          {
            "title": "Placement",
            "desc": ""
          }
        ]
      },
      {
        "key": "message-box",
        "exportName": "",
        "en": "Message Box",
        "zh": "消息弹出框",
        "desc": "确认与输入弹窗",
        "category": "feedback",
        "children": [],
        "usage": [
          {
            "title": "Alert",
            "desc": "Open an alert by calling the ElMessageBox.alert method. It simulates the system's alert, and cannot be closed by pressing ESC or clicking outside the box. In this example, two parameters message and title are received. It is worth mentioning that when the box is closed, it returns a Promise object for further processing. If you are not sure if your target browsers support Promise, you should import a third party polyfill or use callbacks instead like this example."
          },
          {
            "title": "Confirm",
            "desc": "Call ElMessageBox.confirm method to open a confirm, and it simulates the system's confirm. We can also highly customize Message Box by passing a third attribute options which is a literal object. The attribute type indicates the message type, and it's value can be primary, success, error, info and warning. Note that the second attribute title must be a string, and if it is an object, it will be handled as the attribute options. Here we use Promise to handle further processing. primary has been added in ^(2.9.11)."
          },
          {
            "title": "Prompt",
            "desc": "Call ElMessageBox.prompt method to open a prompt, and it simulates the system's prompt. You can use inputPattern parameter to specify your own RegExp pattern. Use inputValidator to specify validation method, and it should return Boolean or String. Returning false or String means the validation has failed, and the string returned will be used as the inputErrorMessage. In addition, you can customize the placeholder of the input box with inputPlaceholder parameter."
          },
          {
            "title": "Use VNode",
            "desc": ""
          },
          {
            "title": "Use VNode With Action Handlers",
            "desc": ""
          },
          {
            "title": "Customization",
            "desc": "The three methods mentioned above are repackagings of the ElMessageBox method. This example calls ElMessageBox method directly using the showCancelButton attribute, which is used to indicate if a cancel button is displayed. Besides we can use cancelButtonClass to add a custom style and cancelButtonText to customize the button text (the confirm button also has these fields, and a complete list of fields can be found at the end of this documentation). This example also uses the beforeClose attribute. It is a method and will be triggered when the MessageBox instance will be closed, and its execution will stop the instance from closing. It has three parameters: action, instance and done. Using it enables you to manipulate the instance before it closes, e.g. activating loading for confirm button; you can invoke the done method to close the MessageBox instance (if done is not called inside beforeClose, the instance will not be closed)."
          },
          {
            "title": "Use HTML String",
            "desc": "Set dangerouslyUseHTMLString to true and message will be treated as an HTML string."
          },
          {
            "title": "Distinguishing cancel and close",
            "desc": "By default, the parameters of Promise's reject callback and callback are 'cancel' when the user cancels (clicking the cancel button) and closes (clicking the close button or mask layer, pressing the ESC key) the MessageBox. If distinguishCancelAndClose is set to true, the parameters of the above two operations are 'cancel' and 'close' respectively."
          },
          {
            "title": "Centered content",
            "desc": "Setting center to true will center the content."
          },
          {
            "title": "Customized Icon",
            "desc": ""
          },
          {
            "title": "Draggable",
            "desc": "Setting draggable to true allows user to drag MessageBox. Set overflow ^(2.5.4) to true can drag overflow the viewport."
          }
        ]
      },
      {
        "key": "notification",
        "exportName": "",
        "en": "Notification",
        "zh": "通知",
        "desc": "右上角通知",
        "category": "feedback",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Element Plus has registered the $notify method and it receives an object as its parameter. In the simplest case, you can set the title field and the message field for the title and body of the notification. By default, the notification automatically closes after 4500ms, but by setting duration you can control its duration. Specifically, if set to 0, it will not close automatically. Note that duration receives a Number in milliseconds."
          },
          {
            "title": "With types",
            "desc": "Element Plus provides five notification types: primary, success, warning, info and error. They are set by the type field, and other values will be ignored. We also registered methods for these types that can be invoked directly like open3 and open4 without passing a type field. primary has been added in ^(2.9.11)."
          },
          {
            "title": "Custom position",
            "desc": "The position attribute defines which corner Notification slides in. It can be top-right, top-left, bottom-right or bottom-left. Defaults to top-right."
          },
          {
            "title": "带偏移",
            "desc": "Set the offset attribute to customize Notification's offset from the edge of the screen. Note that every Notification instance of the same moment should have the same offset."
          },
          {
            "title": "Use HTML string",
            "desc": "Set dangerouslyUseHTMLString to true and message will be treated as an HTML string."
          },
          {
            "title": "Message using functions",
            "desc": ""
          },
          {
            "title": "With progress bar",
            "desc": "Set progress to true to enable the progress bar. The progress bar will show a countdown matching the duration. Pass an object to progress to customize it with the options of [Progress](./progress.html#attributes), e.g. color, which overrides the type-based status color. When pauseOnHover is true (default), hovering over the notification will pause both the timer and the progress bar."
          },
          {
            "title": "Hide close button",
            "desc": "Set the showClose attribute to false so the notification cannot be closed by the user."
          }
        ]
      },
      {
        "key": "popconfirm",
        "exportName": "ElPopconfirm",
        "en": "Popconfirm",
        "zh": "气泡确认",
        "desc": "行内二次确认",
        "category": "feedback",
        "children": [],
        "usage": [
          {
            "title": "Placement",
            "desc": "Use attribute title to set the display content when click the reference element. The attribute placement determines the position of the popconfirm. Its value is [orientation]-[alignment] with four orientations top, left, right, bottom and three alignments start, end, null, and the default alignment is null. Take placement=\"left-end\" for example, popconfirm will display on the left of the element which you are hovering and the bottom of the popconfirm aligns with the bottom of the element."
          },
          {
            "title": "基础用法",
            "desc": "Only title attribute is available in Popconfirm, content will be ignored."
          },
          {
            "title": "Customize",
            "desc": ""
          },
          {
            "title": "Trigger event",
            "desc": ""
          }
        ]
      },
      {
        "key": "popover",
        "exportName": "ElPopover",
        "en": "Popover",
        "zh": "弹出框",
        "desc": "富内容气泡",
        "category": "feedback",
        "children": [],
        "usage": [
          {
            "title": "Placement",
            "desc": "Use attribute content to set the display content when hover. The attribute placement determines the position of the Popover. Its value is [orientation]-[alignment] with four orientations top, left, right, bottom and three alignments start, end, null, and the default alignment is null. Take placement=\"left-end\" for example, Popover will display on the left of the element which you are hovering and the bottom of the Popover aligns with the bottom of the element."
          },
          {
            "title": "基础用法",
            "desc": "The trigger attribute is used to define how popover is triggered: hover, click, focus or contextmenu . If you want to manually control it, you can set :visible."
          },
          {
            "title": "Virtual triggering",
            "desc": ""
          },
          {
            "title": "Rich content",
            "desc": "replace the content attribute with a default slot."
          },
          {
            "title": "Nested operation",
            "desc": ""
          },
          {
            "title": "Directive",
            "desc": ""
          }
        ]
      },
      {
        "key": "tooltip",
        "exportName": "ElTooltip",
        "en": "Tooltip",
        "zh": "文字提示",
        "desc": "悬停说明",
        "category": "feedback",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "Use attribute content to set the display content when hover. The attribute placement determines the position of the tooltip. Its value is [orientation]-[alignment] with four orientations top, left, right, bottom and three alignments start, end, null, and the default alignment is null. Take placement=\"left-end\" for example, Tooltip will display on the left of the element which you are hovering and the bottom of the tooltip aligns with the bottom of the element."
          },
          {
            "title": "主题",
            "desc": "Set effect to modify theme, and the default value is dark."
          },
          {
            "title": "More Content",
            "desc": "Override attribute content of el-tooltip by adding a slot named content."
          },
          {
            "title": "Advanced usage",
            "desc": ""
          },
          {
            "title": "HTML as content",
            "desc": ""
          },
          {
            "title": "Virtual triggering",
            "desc": ""
          },
          {
            "title": "Singleton",
            "desc": ""
          },
          {
            "title": "Controlled",
            "desc": ""
          },
          {
            "title": "Animations",
            "desc": ""
          },
          {
            "title": "Use the `append-to`",
            "desc": ""
          }
        ]
      }
    ]
  },
  {
    "key": "others",
    "title": "其他",
    "en": "Others",
    "components": [
      {
        "key": "divider",
        "exportName": "ElDivider",
        "en": "Divider",
        "zh": "分割线",
        "desc": "内容分隔",
        "category": "others",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "自定义内容",
            "desc": ""
          },
          {
            "title": "dashed line",
            "desc": ""
          },
          {
            "title": "Vertical divider",
            "desc": ""
          }
        ]
      },
      {
        "key": "watermark",
        "exportName": "ElWatermark",
        "en": "Watermark",
        "zh": "水印",
        "desc": "页面防伪水印",
        "category": "others",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": ""
          },
          {
            "title": "Multi-line watermark",
            "desc": ""
          },
          {
            "title": "Image watermark",
            "desc": ""
          },
          {
            "title": "Custom configuration",
            "desc": ""
          }
        ]
      },
      {
        "key": "countdown",
        "exportName": "ElCountdown",
        "en": "Countdown",
        "zh": "",
        "desc": "",
        "category": "others",
        "children": [],
        "usage": [
          {
            "title": "基础用法",
            "desc": "value 传入目标时间，可自定义格式与插槽"
          }
        ]
      }
    ]
  }
];

export const TOTAL_COMPONENTS = 83;
export const TOTAL_USAGES = 598;

( function ( blocks, blockEditor, element, components, i18n ) {
	var el = element.createElement;
	var __ = i18n.__;
	var sprintf = i18n.sprintf;
	var RichText = blockEditor.RichText;
	var InspectorControls = blockEditor.InspectorControls;
	var PanelBody = components.PanelBody;
	var RangeControl = components.RangeControl;
	var ToggleControl = components.ToggleControl;

	var STAR_FILLED =
		'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';
	var STAR_EMPTY =
		'M12 4.24l2.36 4.78.28.57.63.09 5.28.77-3.82 3.73-.46.44.11.63.9 5.26-4.72-2.48-.56-.3-.56.3-4.72 2.48.9-5.26.11-.63-.46-.44-3.82-3.73 5.28-.77.63-.09.28-.57L12 4.24m0-2.24a.76.76 0 0 0-.68.42L8.24 8.16l-6.9 1a.76.76 0 0 0-.42 1.3l5 4.86-1.18 6.87a.76.76 0 0 0 1.1.8L12 19.51l6.16 3.24a.76.76 0 0 0 1.1-.8l-1.18-6.87 5-4.86a.76.76 0 0 0-.42-1.3l-6.9-1L12.68 2.4A.76.76 0 0 0 12 2z';

	function starIcon( filled, key ) {
		return el(
			'svg',
			{
				key: key,
				className: 'rsb-star',
				viewBox: '0 0 24 24',
				width: 22,
				height: 22,
				'aria-hidden': 'true',
			},
			el( 'path', { d: filled ? STAR_FILLED : STAR_EMPTY } )
		);
	}

	function getPointCount( attributes ) {
		return Math.min( 10, Math.max( 2, attributes.points || 5 ) );
	}

	function getValue( attributes ) {
		return Math.min(
			getPointCount( attributes ),
			Math.max( 0, attributes.value || 0 )
		);
	}

	function renderPoints( attributes ) {
		var points = getPointCount( attributes );
		var displayStyle = attributes.displayStyle;
		var value = getValue( attributes );
		var nodes = [];

		for ( var i = 1; i <= points; i++ ) {
			if ( displayStyle === 'stars' ) {
				nodes.push( starIcon( i <= value, i ) );
			} else {
				nodes.push(
					el(
						'span',
						{
							className:
								'rsb-point' +
								( value && i <= value ? ' is-filled' : '' ),
							key: i,
						},
						String( i )
					)
				);
			}
		}
		return nodes;
	}

	function ratingSummary( attributes ) {
		var points = getPointCount( attributes );
		var value = getValue( attributes );

		if ( attributes.displayStyle === 'stars' ) {
			return value
				? sprintf(
						/* translators: 1: selected rating, 2: maximum rating. */
						__( 'Star rating: %1$d out of %2$d.', 'rating-scale-block' ),
						value,
						points
				  )
				: sprintf(
						/* translators: %d: maximum number of stars. */
						__(
							'Unrated star rating with %d possible stars.',
							'rating-scale-block'
						),
						points
				  );
		}

		return value
			? sprintf(
					/* translators: 1: selected rating, 2: maximum rating. */
					__( 'Selected value: %1$d out of %2$d.', 'rating-scale-block' ),
					value,
					points
			  )
			: '';
	}

	function scaleMarkup( attributes, setters ) {
		var isEditing = !! setters;
		var summary = ratingSummary( attributes );
		var trackClass =
			'rsb-track' +
			( attributes.displayStyle === 'stars' ? ' is-stars' : '' );

		var lowLabelProps = {
			tagName: 'span',
			className: 'rsb-label rsb-label-low',
			value: attributes.lowLabel,
		};
		var highLabelProps = {
			tagName: 'span',
			className: 'rsb-label rsb-label-high',
			value: attributes.highLabel,
		};

		if ( isEditing ) {
			lowLabelProps[ 'aria-label' ] = __(
				'Low-end label',
				'rating-scale-block'
			);
			lowLabelProps.onChange = function ( value ) {
				setters.setAttributes( { lowLabel: value } );
			};
			lowLabelProps.placeholder = __( 'Low label…', 'rating-scale-block' );
			highLabelProps[ 'aria-label' ] = __(
				'High-end label',
				'rating-scale-block'
			);
			highLabelProps.onChange = function ( value ) {
				setters.setAttributes( { highLabel: value } );
			};
			highLabelProps.placeholder = __( 'High label…', 'rating-scale-block' );
		}

		return el(
			'div',
			{
				className: 'rsb-scale',
			},
			el( isEditing ? RichText : RichText.Content, lowLabelProps ),
			summary
				? el( 'span', { className: 'rsb-screen-reader-text' }, summary )
				: null,
			el(
				'div',
				{
					className: trackClass,
					'aria-hidden':
						isEditing || attributes.displayStyle === 'stars'
							? 'true'
							: undefined,
				},
				renderPoints( attributes )
			),
			el( isEditing ? RichText : RichText.Content, highLabelProps )
		);
	}

	function legacyScaleMarkup( attributes ) {
		var trackClass =
			'rsb-track' +
			( attributes.displayStyle === 'stars' ? ' is-stars' : '' );

		return el(
			'div',
			{
				className: 'rsb-scale',
				role: 'img',
				'aria-label':
					( attributes.value
						? attributes.value + ' out of ' + attributes.points + '. '
						: '' ) +
					attributes.lowLabel +
					' to ' +
					attributes.highLabel +
					' rating scale',
			},
			el( RichText.Content, {
				tagName: 'span',
				className: 'rsb-label rsb-label-low',
				value: attributes.lowLabel,
				'aria-hidden': 'true',
			} ),
			el( 'div', { className: trackClass }, renderPoints( attributes ) ),
			el( RichText.Content, {
				tagName: 'span',
				className: 'rsb-label rsb-label-high',
				value: attributes.highLabel,
				'aria-hidden': 'true',
			} )
		);
	}

	blocks.registerBlockType( 'rsb/rating-scale', {
		edit: function ( props ) {
			var attributes = props.attributes;
			var setAttributes = props.setAttributes;

			return el(
				element.Fragment,
				{},
				el(
					InspectorControls,
					{},
					el(
						PanelBody,
						{ title: __( 'Scale settings', 'rating-scale-block' ) },
						el( RangeControl, {
							label: __( 'Number of points', 'rating-scale-block' ),
							value: attributes.points,
							onChange: function ( value ) {
								setAttributes( {
									points: value,
									value: Math.min( getValue( attributes ), value ),
								} );
							},
							min: 2,
							max: 10,
						} ),
						el( ToggleControl, {
							label: __( 'Display as stars', 'rating-scale-block' ),
							checked: attributes.displayStyle === 'stars',
							onChange: function ( checked ) {
								setAttributes( {
									displayStyle: checked ? 'stars' : 'circles',
								} );
							},
						} ),
						el( RangeControl, {
							label: __(
								'Filled value (0 = legend only)',
								'rating-scale-block'
							),
							value: attributes.value,
							onChange: function ( value ) {
								setAttributes( { value: value } );
							},
							min: 0,
							max: attributes.points,
						} )
					)
				),
				scaleMarkup( attributes, { setAttributes: setAttributes } )
			);
		},

		save: function ( props ) {
			return scaleMarkup( props.attributes, null );
		},

		deprecated: [
			{
				attributes: {
					lowLabel: { type: 'string', default: 'No benefits' },
					highLabel: {
						type: 'string',
						default: 'Substantial benefits',
					},
					points: { type: 'number', default: 5 },
					displayStyle: { type: 'string', default: 'circles' },
					value: { type: 'number', default: 0 },
				},
				save: function ( props ) {
					return legacyScaleMarkup( props.attributes );
				},
			},
		],
	} );

	blocks.registerBlockVariation( 'rsb/rating-scale', {
		name: 'star-rating',
		title: __( 'Star rating', 'rating-scale-block' ),
		description: __(
			'Same scale, shown as filled stars instead of numbered points.',
			'rating-scale-block'
		),
		icon: 'star-filled',
		attributes: {
			displayStyle: 'stars',
			points: 5,
			value: 0,
			lowLabel: '',
			highLabel: '',
		},
		isDefault: false,
		scope: [ 'inserter', 'transform' ],
		example: {
			attributes: {
				displayStyle: 'stars',
				points: 5,
				value: 3,
				lowLabel: '',
				highLabel: '',
			},
		},
	} );
} )(
	window.wp.blocks,
	window.wp.blockEditor,
	window.wp.element,
	window.wp.components,
	window.wp.i18n
);

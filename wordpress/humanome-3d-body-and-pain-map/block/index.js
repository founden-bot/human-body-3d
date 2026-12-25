/**
 * The block "3D body" and its other form, "Pain map". Written for the editor as it is, without a build step.
 */
( function ( wp, data ) {
	const { createElement: el, Fragment, useEffect, useRef, useState } = wp.element;
	const { registerBlockType, registerBlockVariation } = wp.blocks;
	const { InspectorControls, useBlockProps } = wp.blockEditor;
	const { PanelBody, CheckboxControl, ToggleControl, SelectControl, RangeControl, FormTokenField, TextControl, ColorPalette, BaseControl } = wp.components;
	const { __ } = wp.i18n;

	const LAYERS = [ [ 'skin', __( 'Skin', 'humanome-3d-body-and-pain-map' ) ], [ 'muscles', __( 'Muscles', 'humanome-3d-body-and-pain-map' ) ], [ 'bones', __( 'Bones', 'humanome-3d-body-and-pain-map' ) ], [ 'joints', __( 'Joints', 'humanome-3d-body-and-pain-map' ) ], [ 'organs', __( 'Organs', 'humanome-3d-body-and-pain-map' ) ], [ 'vessels', __( 'Vessels', 'humanome-3d-body-and-pain-map' ) ], [ 'nerves', __( 'Nerves', 'humanome-3d-body-and-pain-map' ) ] ];
	const COLOURS = [ [ __( 'Red', 'humanome-3d-body-and-pain-map' ), '#d93a3a' ], [ __( 'Blue', 'humanome-3d-body-and-pain-map' ), '#2f7bff' ], [ __( 'Green', 'humanome-3d-body-and-pain-map' ), '#27a376' ], [ __( 'Yellow', 'humanome-3d-body-and-pain-map' ), '#f2b01e' ], [ __( 'Purple', 'humanome-3d-body-and-pain-map' ), '#8e3bd9' ] ].map( ( [ name, color ] ) => ( { name, color } ) );
	const BEHIND = [ [ __( 'White', 'humanome-3d-body-and-pain-map' ), '#ffffff' ], [ __( 'Light gray', 'humanome-3d-body-and-pain-map' ), '#eef1f4' ], [ __( 'Dark', 'humanome-3d-body-and-pain-map' ), '#101828' ] ].map( ( [ name, color ] ) => ( { name, color } ) );
	/** The pain map's languages, each as its own readers write it. */
	const LANGUAGES = [ [ 'en', 'English' ], [ 'es', 'Español' ], [ 'fr', 'Français' ], [ 'de', 'Deutsch' ], [ 'pt', 'Português' ], [ 'it', 'Italiano' ], [ 'nl', 'Nederlands' ] ];
	const words = ( text ) => text.split( ',' ).filter( Boolean );
	const SIDE = { left: __( 'left', 'humanome-3d-body-and-pain-map' ), right: __( 'right', 'humanome-3d-body-and-pain-map' ) };

	/** The names of all parts, fetched once and only when somebody opens a block's settings. */
	let list = null;
	const allParts = () => ( list = list || fetch( data.parts ).then( ( r ) => r.json() ).catch( () => ( list = null ) || [] ) );

	function Parts( { value, onChange } ) {
		const [ parts, setParts ] = useState( [] );
		useEffect( () => { let here = true; allParts().then( ( p ) => here && setParts( p ) ); return () => { here = false; }; }, [] );
		// "femur:left" is "Femur (left)": a part with two sides is offered whole, and each side by itself.
		const named = new Map(), ids = new Map();
		for ( const p of parts ) {
			for ( const side of p.sides ? [ '', 'left', 'right' ] : [ '' ] ) {
				const id = side ? p.id + ':' + side : p.id, name = side ? p.name + ' (' + SIDE[ side ] + ')' : p.name;
				if ( ! ids.has( name ) ) { ids.set( name, id ); named.set( id, name ); }
			}
		}
		const show = ( word ) => named.get( word.split( '@' )[ 0 ] ) || word;
		return el( FormTokenField, {
			label: __( 'Parts to color', 'humanome-3d-body-and-pain-map' ), value: words( value ).map( show ), suggestions: [ ...ids.keys() ], maxSuggestions: 12,
			placeholder: __( 'Heart, femur, sciatic nerve', 'humanome-3d-body-and-pain-map' ), __experimentalValidateInput: ( t ) => ids.has( t ) || named.has( t ), __next40pxDefaultSize: true, __nextHasNoMarginBottom: true,
			// A part that already stands there keeps the color it came with.
			onChange: ( now ) => { const before = new Map( words( value ).map( ( word ) => [ show( word ), word ] ) ); onChange( now.map( ( t ) => before.get( t ) || ids.get( t ) || t ).join( ',' ) ); },
		} );
	}

	/** The body itself, in the editor. It takes the mouse once the block is chosen, so that the block can be chosen. */
	function Body( { options, height, active } ) {
		const box = useRef( null ), body = useRef( null ), said = JSON.stringify( options );
		useEffect( () => { body.current = window.HumanBody3D.createBody( box.current, options ); return () => { body.current.destroy(); body.current = null; }; }, [ options.mode ] );
		useEffect( () => { if ( body.current ) body.current.set( options ); }, [ said ] );
		return el( 'div', { ref: box, style: { height: height + 'px', pointerEvents: active ? 'auto' : 'none' } } );
	}

	const Colour = ( { label, colors, value, onChange } ) => el( BaseControl, { label, id: undefined, __nextHasNoMarginBottom: true }, el( ColorPalette, { colors, value: value || undefined, onChange: ( c ) => onChange( c || '' ), clearable: true } ) );

	function edit( { attributes: a, setAttributes: set, isSelected } ) {
		const pain = a.mode === 'pain', on = words( a.layers ), [ yours, ...theirs ] = words( a.languages );
		const options = { mode: a.mode, layers: a.layers, parts: a.parts, rest: a.rest, labels: a.labels, view: a.view, spin: a.spin, controls: a.controls, accent: a.accent || null, background: a.background || null, languages: a.languages, licenseKey: data.key || undefined };
		return el( Fragment, null,
			el( InspectorControls, null,
				el( PanelBody, { title: __( 'What it shows', 'humanome-3d-body-and-pain-map' ) },
					el( SelectControl, { label: __( 'Visitors', 'humanome-3d-body-and-pain-map' ), value: a.mode, options: [ { value: 'body', label: __( 'turn it and press parts', 'humanome-3d-body-and-pain-map' ) }, { value: 'pain', label: __( 'mark where it hurts', 'humanome-3d-body-and-pain-map' ) } ], onChange: ( mode ) => set( { mode } ), __next40pxDefaultSize: true, __nextHasNoMarginBottom: true } ),
					! pain && el( BaseControl, { label: __( 'Layers', 'humanome-3d-body-and-pain-map' ), id: undefined, __nextHasNoMarginBottom: true }, LAYERS.map( ( [ id, label ] ) => el( CheckboxControl, { key: id, label, checked: on.includes( id ), __nextHasNoMarginBottom: true, onChange: ( yes ) => { const next = LAYERS.map( ( [ l ] ) => l ).filter( ( l ) => ( l === id ? yes : on.includes( l ) ) ); if ( next.length ) set( { layers: next.join( ',' ) } ); } } ) ) ),
					! pain && el( Parts, { value: a.parts, onChange: ( parts ) => set( { parts } ) } ),
					! pain && a.parts && el( Colour, { label: __( 'Their color', 'humanome-3d-body-and-pain-map' ), colors: COLOURS, value: a.accent, onChange: ( accent ) => set( { accent } ) } ),
					! pain && a.parts && el( ToggleControl, { label: __( 'Names beside them', 'humanome-3d-body-and-pain-map' ), checked: a.labels, onChange: ( labels ) => set( { labels } ), __nextHasNoMarginBottom: true } ),
					! pain && a.parts && el( SelectControl, { label: __( 'The rest of the body', 'humanome-3d-body-and-pain-map' ), value: a.rest, options: [ { value: 'glass', label: __( 'like glass', 'humanome-3d-body-and-pain-map' ) }, { value: 'solid', label: __( 'solid', 'humanome-3d-body-and-pain-map' ) }, { value: 'none', label: __( 'hidden', 'humanome-3d-body-and-pain-map' ) } ], onChange: ( rest ) => set( { rest } ), __next40pxDefaultSize: true, __nextHasNoMarginBottom: true } )
				),
				pain && el( PanelBody, { title: __( 'Languages', 'humanome-3d-body-and-pain-map' ) },
					el( SelectControl, { label: __( 'You read the answers in', 'humanome-3d-body-and-pain-map' ), value: yours, options: LANGUAGES.map( ( [ value, label ] ) => ( { value, label } ) ), onChange: ( id ) => set( { languages: [ id, ...theirs.filter( ( l ) => l !== id ) ].join( ',' ) } ), __next40pxDefaultSize: true, __nextHasNoMarginBottom: true } ),
					el( BaseControl, { label: __( 'Patients can also choose', 'humanome-3d-body-and-pain-map' ), id: undefined, __nextHasNoMarginBottom: true }, LANGUAGES.filter( ( [ id ] ) => id !== yours ).map( ( [ id, label ] ) => el( CheckboxControl, { key: id, label, checked: theirs.includes( id ), __nextHasNoMarginBottom: true, onChange: ( yes ) => set( { languages: [ yours, ...LANGUAGES.map( ( [ l ] ) => l ).filter( ( l ) => l !== yours && ( l === id ? yes : theirs.includes( l ) ) ) ].join( ',' ) } ) } ) ) )
				),
				pain && el( PanelBody, { title: __( 'In a form', 'humanome-3d-body-and-pain-map' ) },
					el( TextControl, { label: __( 'Field that takes the marks', 'humanome-3d-body-and-pain-map' ), value: a.fills, placeholder: '#field-id', onChange: ( fills ) => set( { fills } ), __next40pxDefaultSize: true, __nextHasNoMarginBottom: true, help: __( 'The id of a text field on this page, with # before it. What is marked is written there, in words. Leave it empty and visitors save a picture.', 'humanome-3d-body-and-pain-map' ) } )
				),
				el( PanelBody, { title: __( 'How it stands', 'humanome-3d-body-and-pain-map' ), initialOpen: false },
					el( SelectControl, { label: __( 'Opens on the', 'humanome-3d-body-and-pain-map' ), value: a.view, options: [ [ 'front', __( 'front', 'humanome-3d-body-and-pain-map' ) ], [ 'back', __( 'back', 'humanome-3d-body-and-pain-map' ) ], [ 'left', SIDE.left ], [ 'right', SIDE.right ] ].map( ( [ value, label ] ) => ( { value, label } ) ), onChange: ( view ) => set( { view } ), __next40pxDefaultSize: true, __nextHasNoMarginBottom: true } ),
					el( RangeControl, { label: __( 'Height in pixels', 'humanome-3d-body-and-pain-map' ), value: a.height, min: 300, max: 1000, step: 10, onChange: ( height ) => set( { height: height || 600 } ), __next40pxDefaultSize: true, __nextHasNoMarginBottom: true } ),
					el( ToggleControl, { label: __( 'Buttons on it', 'humanome-3d-body-and-pain-map' ), checked: a.controls, onChange: ( controls ) => set( { controls } ), __nextHasNoMarginBottom: true } ),
					el( ToggleControl, { label: __( 'Turns slowly until someone takes hold', 'humanome-3d-body-and-pain-map' ), checked: a.spin, onChange: ( spin ) => set( { spin } ), __nextHasNoMarginBottom: true } ),
					el( Colour, { label: __( 'Behind it', 'humanome-3d-body-and-pain-map' ), colors: BEHIND, value: a.background, onChange: ( background ) => set( { background } ) } ),
					data.settings && ! data.key && el( 'p', null, el( 'a', { href: data.settings }, __( 'Without our name on it', 'humanome-3d-body-and-pain-map' ) ) )
				)
			),
			el( 'div', useBlockProps(), el( Body, { options, height: a.height, active: isSelected } ) )
		);
	}

	registerBlockType( 'humanome/body', { edit, save: () => null } );
	registerBlockVariation( 'humanome/body', { name: 'pain', title: __( 'Pain map', 'humanome-3d-body-and-pain-map' ), description: __( 'Patients mark where it hurts, how much and what it feels like.', 'humanome-3d-body-and-pain-map' ), icon: 'heart', keywords: [ __( 'pain', 'humanome-3d-body-and-pain-map' ), __( 'intake', 'humanome-3d-body-and-pain-map' ), __( 'body chart', 'humanome-3d-body-and-pain-map' ) ], attributes: { mode: 'pain' }, isActive: [ 'mode' ], scope: [ 'inserter', 'transform' ] } );
} )( window.wp, window.humanomeBody || {} );

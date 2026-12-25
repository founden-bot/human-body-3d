<?php
/**
 * Plugin Name:       Humanome 3D Body and Pain Map
 * Plugin URI:        https://humanome.co/3d-body-for-websites
 * Description:       A 3D human body people turn and press, and a pain map patients mark before their visit. A block, a shortcode and a field for Contact Form 7.
 * Version:           1.0.0
 * Requires at least: 6.4
 * Requires PHP:      7.4
 * Author:            Humanome
 * Author URI:        https://humanome.co
 * License:           GPL-3.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-3.0.html
 * Text Domain:       humanome-3d-body-and-pain-map
 *
 * The body itself is drawn by a page at humanome.co, inside a frame. What a visitor marks stays between their browser and this site.
 *
 * @package Humanome_Body
 */

defined( 'ABSPATH' ) || exit;

define( 'HUMANOME_BODY_VERSION', '1.0.0' );

/** What may be asked of the body, and the only values each option takes. A list takes several, with commas. */
function humanome_body_options() {
	return array(
		'mode'       => '/^(body|pain)$/',
		'layers'     => '/^(skin|muscles|bones|joints|organs|vessels|nerves)(,(skin|muscles|bones|joints|organs|vessels|nerves))*$/',
		'parts'      => '/^[a-z0-9-]+(:(left|right|both))?(@[0-9a-f]{3,6})?(,[a-z0-9-]+(:(left|right|both))?(@[0-9a-f]{3,6})?)*$/i',
		'rest'       => '/^(glass|solid|none)$/',
		'fit'        => '/^(parts|body)$/',
		'labels'     => '/^(1|0|true|false)$/',
		'skin'       => '/^(0(\.\d+)?|1(\.0+)?)$/',
		'view'       => '/^(front|back|left|right|above)$/',
		'zoom'       => '/^\d{1,2}(\.\d+)?$/',
		'spin'       => '/^(1|0|true|false)$/',
		'controls'   => '/^(1|0|true|false)$/',
		'background' => '/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i',
		'accent'     => '/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i',
		'tone'       => '/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i',
		'languages'  => '/^(en|es|fr|de|pt|it|nl)(,(en|es|fr|de|pt|it|nl))*$/',
		'lang'       => '/^(en|es|fr|de|pt|it|nl)$/',
		'codes'      => '/^icd-10-cm$/',
	);
}

/** The key that takes our name off the body, or nothing. */
function humanome_body_key() {
	$key = get_option( 'humanome_body_key', '' );
	return is_string( $key ) && preg_match( '/^hb_[A-Za-z0-9]{6,64}$/', $key ) ? $key : '';
}

/**
 * The tag that becomes the body. Every value is checked here, so the block, the shortcode and the form field all come through one door.
 *
 * @param array  $asked  Options by name.
 * @param string $around Attributes of the block, already escaped.
 */
function humanome_body_tag( $asked, $around = '' ) {
	wp_enqueue_script( 'humanome-body' );
	$words = array();
	foreach ( humanome_body_options() as $name => $good ) {
		$value = isset( $asked[ $name ] ) ? $asked[ $name ] : '';
		$value = is_bool( $value ) ? ( $value ? '1' : '0' ) : str_replace( ' ', '', (string) $value );
		if ( '' !== $value && preg_match( $good, $value ) ) {
			$words[ $name ] = $value;
		}
	}
	// In a form: the name the marks are sent under, or the field that is already there and takes them.
	foreach ( array( 'name', 'fills' ) as $name ) {
		if ( ! empty( $asked[ $name ] ) ) {
			$words[ $name ] = sanitize_text_field( $asked[ $name ] );
		}
	}
	if ( humanome_body_key() ) {
		$words['license-key'] = humanome_body_key();
	}
	$height = isset( $asked['height'] ) ? min( 1600, max( 240, absint( $asked['height'] ) ) ) : 600;
	$out    = '';
	foreach ( $words as $name => $value ) {
		$out .= sprintf( ' %s="%s"', $name, esc_attr( $value ) );
	}
	return sprintf( '<div %s><human-body%s style="display:block;height:%dpx"></human-body></div>', $around ? $around : 'class="humanome-body"', $out, $height );
}

add_action(
	'init',
	function () {
		$here = plugin_dir_url( __FILE__ );
		wp_register_script( 'humanome-body', $here . 'assets/human-body.js', array(), HUMANOME_BODY_VERSION, array( 'strategy' => 'defer' ) );
		wp_register_script( 'humanome-body-block', $here . 'block/index.js', array( 'humanome-body', 'wp-blocks', 'wp-block-editor', 'wp-components', 'wp-element', 'wp-i18n' ), HUMANOME_BODY_VERSION, true );
		wp_set_script_translations( 'humanome-body-block', 'humanome-3d-body-and-pain-map' );
		wp_localize_script(
			'humanome-body-block',
			'humanomeBody',
			array(
				'parts'    => $here . 'assets/parts.json',
				'key'      => current_user_can( 'edit_posts' ) ? humanome_body_key() : '',
				'settings' => current_user_can( 'manage_options' ) ? admin_url( 'options-general.php?page=humanome-body' ) : '',
			)
		);
		register_block_type(
			__DIR__ . '/block',
			array(
				'render_callback' => function ( $attributes ) {
					return humanome_body_tag( $attributes, get_block_wrapper_attributes() );
				},
			)
		);
		add_shortcode(
			'human_body',
			function ( $asked ) {
				return humanome_body_tag( is_array( $asked ) ? $asked : array() );
			}
		);
	}
);

/*
 * Contact Form 7: [pain_map where-it-hurts], or [pain_map* where-it-hurts] when an answer is needed. In the mail, [where-it-hurts] is
 * what was marked, in words.
 */
add_action(
	'wpcf7_init',
	function () {
		wpcf7_add_form_tag(
			array( 'pain_map', 'pain_map*' ),
			function ( $tag ) {
				if ( empty( $tag->name ) ) {
					return '';
				}
				$asked = array( 'mode' => 'pain', 'name' => $tag->name );
				foreach ( array( 'view', 'background', 'height', 'tone', 'languages', 'lang', 'codes' ) as $name ) {
					$asked[ $name ] = $tag->get_option( $name, '', true );
				}
				// Contact Form 7 takes no comma inside a tag, so its own way of writing a list is used: languages:en|es.
				$asked['languages'] = str_replace( '|', ',', (string) $asked['languages'] );
				if ( ! $asked['height'] ) {
					unset( $asked['height'] );
				}
				return sprintf( '<span class="wpcf7-form-control-wrap" data-name="%s">%s%s</span>', esc_attr( $tag->name ), humanome_body_tag( $asked, 'class="wpcf7-form-control humanome-body"' ), wpcf7_get_validation_error( $tag->name ) );
			},
			array( 'name-attr' => true )
		);
	}
);
add_filter(
	'wpcf7_validate_pain_map*',
	function ( $result, $tag ) {
		// Contact Form 7 has checked the form's own nonce by now.
		$marked = isset( $_POST[ $tag->name ] ) ? sanitize_text_field( wp_unslash( $_POST[ $tag->name ] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing
		if ( '' === $marked ) {
			$result->invalidate( $tag, wpcf7_get_message( 'invalid_required' ) );
		}
		return $result;
	},
	10,
	2
);

/* Settings, 3D body: the key, and how the body is put in a form. */
add_action(
	'admin_init',
	function () {
		register_setting(
			'humanome_body',
			'humanome_body_key',
			array(
				'type'              => 'string',
				'default'           => '',
				'sanitize_callback' => function ( $key ) {
					$key = trim( sanitize_text_field( (string) $key ) );
					if ( '' !== $key && ! preg_match( '/^hb_[A-Za-z0-9]{6,64}$/', $key ) ) {
						add_settings_error( 'humanome_body_key', 'humanome_body_key', __( 'A key starts with hb_ and is in the email you got when you bought the plan.', 'humanome-3d-body-and-pain-map' ) );
						return humanome_body_key();
					}
					return $key;
				},
			)
		);
	}
);
add_action(
	'admin_menu',
	function () {
		add_options_page( __( '3D body', 'humanome-3d-body-and-pain-map' ), __( '3D body', 'humanome-3d-body-and-pain-map' ), 'manage_options', 'humanome-body', 'humanome_body_settings' );
	}
);
add_filter(
	'plugin_action_links_' . plugin_basename( __FILE__ ),
	function ( $links ) {
		array_unshift( $links, sprintf( '<a href="%s">%s</a>', esc_url( admin_url( 'options-general.php?page=humanome-body' ) ), esc_html__( 'Settings', 'humanome-3d-body-and-pain-map' ) ) );
		return $links;
	}
);

/** The page under Settings. */
function humanome_body_settings() {
	?>
	<div class="wrap">
		<h1><?php esc_html_e( '3D body', 'humanome-3d-body-and-pain-map' ); ?></h1>
		<h2><?php esc_html_e( 'On a page', 'humanome-3d-body-and-pain-map' ); ?></h2>
		<p><?php esc_html_e( 'Add the block “3D body” or “Pain map”. Without the block editor, use a shortcode:', 'humanome-3d-body-and-pain-map' ); ?></p>
		<p><code>[human_body layers="muscles,bones"]</code></p>
		<p><code>[human_body parts="heart,left-lung,right-lung" labels="1"]</code></p>
		<p><code>[human_body mode="pain"]</code></p>
		<h2><?php esc_html_e( 'In a form', 'humanome-3d-body-and-pain-map' ); ?></h2>
		<p><?php esc_html_e( 'What a patient marks is sent with the form, in words: “Left knee: ache, 6 out of 10.” It is never sent to us.', 'humanome-3d-body-and-pain-map' ); ?></p>
		<p>
			<?php
			/* translators: 1: a form tag, 2: a mail tag. */
			echo wp_kses( sprintf( __( 'Contact Form 7: put %1$s in the form and %2$s in the mail.', 'humanome-3d-body-and-pain-map' ), '<code>[pain_map where-it-hurts]</code>', '<code>[where-it-hurts]</code>' ), array( 'code' => array() ) );
			?>
		</p>
		<p>
			<?php
			/* translators: %s: a shortcode. */
			echo wp_kses( sprintf( __( 'Any other form: add a paragraph field to it, then put this above the form, with the field’s own id: %s', 'humanome-3d-body-and-pain-map' ), '<code>[human_body mode="pain" fills="#field-id"]</code>' ), array( 'code' => array() ) );
			?>
		</p>
		<h2><?php esc_html_e( 'In more languages', 'humanome-3d-body-and-pain-map' ); ?></h2>
		<p><?php esc_html_e( 'List the languages your patients can choose from, your own first. They mark the body in theirs, and you read the answer in yours. There are seven: en, es, fr, de, pt, it, nl.', 'humanome-3d-body-and-pain-map' ); ?></p>
		<p><code>[human_body mode="pain" languages="en,es"]</code></p>
		<p><code>[pain_map where-it-hurts languages:en|es]</code></p>
		<h2><?php esc_html_e( 'Without our name on it', 'humanome-3d-body-and-pain-map' ); ?></h2>
		<p>
			<?php esc_html_e( 'The body is free, with a small “3D body by Humanome” at its foot. A plan takes that line off.', 'humanome-3d-body-and-pain-map' ); ?>
			<a href="https://humanome.co/3d-body-for-websites#price"><?php esc_html_e( 'See the plan', 'humanome-3d-body-and-pain-map' ); ?></a>
		</p>
		<p><?php esc_html_e( 'With a plan the pain map can also write the ICD-10-CM code behind each place your patient marks: “Left knee: ache, 6 out of 10 (M25.562).”', 'humanome-3d-body-and-pain-map' ); ?></p>
		<p><code>[human_body mode="pain" codes="icd-10-cm"]</code></p>
		<p><code>[pain_map where-it-hurts codes:icd-10-cm]</code></p>
		<form method="post" action="options.php">
			<?php settings_fields( 'humanome_body' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="humanome_body_key"><?php esc_html_e( 'Your key', 'humanome-3d-body-and-pain-map' ); ?></label></th>
					<td><input type="text" id="humanome_body_key" name="humanome_body_key" class="regular-text code" autocomplete="off" spellcheck="false" placeholder="hb_…" value="<?php echo esc_attr( humanome_body_key() ); ?>"></td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}
